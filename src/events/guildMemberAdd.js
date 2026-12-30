const { Events } = require('discord.js');
const { ensureGuildSettings } = require('../db/database');
const { baseEmbed } = require('../utils/embeds');
const { sendLog } = require('../utils/logger');
const { COLORS } = require('../config/constants');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const settings = ensureGuildSettings(member.guild.id);

    // Auto-role assignment
    if (settings.auto_role) {
      const role = member.guild.roles.cache.get(settings.auto_role);
      if (role) {
        await member.roles.add(role, 'Auto-Role on join').catch(() => {});
      }
    }

    // Welcome embed
    if (settings.welcome_channel) {
      const channel = member.guild.channels.cache.get(settings.welcome_channel);
      if (channel && channel.isTextBased()) {
        const embed = baseEmbed(COLORS.PRIMARY)
          .setTitle(`🎤 هلا بيك بساحة الراب العراقي!`)
          .setDescription(
            `نوّرتنا ${member} 🔥\n` +
              `أنت العضو رقم **#${member.guild.memberCount}** بالكيميونتي!\n\n` +
              'اقرأ القوانين، اختار رول تخصصك الفني، وشاركنا باراتك وتراكاتك.'
          )
          .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
          .addFields(
            { name: '📅 عمر الحساب', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: '👥 إجمالي الأعضاء', value: `**${member.guild.memberCount}**`, inline: true }
          );

        await channel.send({ content: `${member}`, embeds: [embed] }).catch(() => {});
      }
    }

    await sendLog(member.guild, {
      title: '📥 دخول عضو جديد',
      color: COLORS.SUCCESS,
      thumbnail: member.user.displayAvatarURL({ size: 128 }),
      fields: [
        { name: 'العضو', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
        { name: 'تاريخ إنشاء الحساب', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
      ],
    });
  },
};
