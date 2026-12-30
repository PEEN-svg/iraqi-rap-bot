const { Events } = require('discord.js');
const { ensureGuildSettings, addXp } = require('../db/database');
const { containsDiscordInvite, checkSpam, resetSpamHistory } = require('../utils/automod');
const { isStaff } = require('../utils/permissions');
const { sendLog } = require('../utils/logger');
const { baseEmbed, warningEmbed } = require('../utils/embeds');
const { COLORS, getRankForLevel } = require('../config/constants');

const XP_COOLDOWN_MS = 60_000;
const xpCooldowns = new Map();

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (!message.guild || message.author.bot || !message.member) return;

    const settings = ensureGuildSettings(message.guild.id);
    const staff = isStaff(message.member);

    // 1. Auto-Moderation (Skip staff)
    if (!staff) {
      if (settings.anti_invite && containsDiscordInvite(message.content)) {
        await message.delete().catch(() => {});
        const warnMsg = await message.channel
          .send({ content: `${message.author}`, embeds: [warningEmbed('ممنوع نشر روابط دعوة لسيرفرات أخرى!', '🚫 حماية السيرفر')] })
          .catch(() => null);
        if (warnMsg) setTimeout(() => warnMsg.delete().catch(() => {}), 5000);

        await sendLog(message.guild, {
          title: '🚫 حذف رابط دعوة (Anti-Invite)',
          color: COLORS.CRIMSON,
          fields: [
            { name: 'العضو', value: `${message.author} (\`${message.author.id}\`)`, inline: true },
            { name: 'القناة', value: `${message.channel}`, inline: true },
            { name: 'المحتوى', value: message.content.slice(0, 1000) },
          ],
        });
        return;
      }

      if (settings.anti_spam && checkSpam(message.guild.id, message.author.id)) {
        resetSpamHistory(message.guild.id, message.author.id);
        await message.member.timeout(2 * 60_000, 'AutoMod: Spam detected').catch(() => {});
        const warnMsg = await message.channel
          .send({
            content: `${message.author}`,
            embeds: [warningEmbed('تم كتمك لمدة دقيقتين بسبب السبام المتكرر.', '🛑 منع السبام')],
          })
          .catch(() => null);
        if (warnMsg) setTimeout(() => warnMsg.delete().catch(() => {}), 7000);

        await sendLog(message.guild, {
          title: '🛑 كتم تلقائي بسبب السبام (Anti-Spam)',
          color: COLORS.WARNING,
          fields: [
            { name: 'العضو', value: `${message.author} (\`${message.author.id}\`)`, inline: true },
            { name: 'القناة', value: `${message.channel}`, inline: true },
            { name: 'المدة', value: 'دقيقتين', inline: true },
          ],
        });
        return;
      }
    }

    // 2. XP & Leveling
    if (!settings.xp_enabled || message.content.length < 3) return;
    const key = `${message.guild.id}:${message.author.id}`;
    const last = xpCooldowns.get(key) || 0;
    const now = Date.now();
    if (now - last < XP_COOLDOWN_MS) return;

    xpCooldowns.set(key, now);
    const gain = Math.floor(Math.random() * 11) + 15; // 15-25 XP
    const res = addXp(message.guild.id, message.author.id, gain, true);

    if (res.leveledUp) {
      const rank = getRankForLevel(res.level);
      const prevRank = getRankForLevel(res.previousLevel);
      const promoted = rank.name !== prevRank.name;

      const embed = baseEmbed(COLORS.PRIMARY)
        .setTitle(promoted ? '👑 ترقية جديدة بالساحة!' : '⭐ لفل آب!')
        .setDescription(
          `مبروك ${message.author}! وصلت للمستوى **${res.level}** 🔥` +
            (promoted ? `\n\nارتقيت إلى رتبة: **${rank.name}**` : '')
        );

      const levelMsg = await message.channel.send({ embeds: [embed] }).catch(() => null);
      if (levelMsg) setTimeout(() => levelMsg.delete().catch(() => {}), 12_000);
    }
  },
};
