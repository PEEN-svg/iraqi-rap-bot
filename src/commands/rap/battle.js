const { SlashCommandBuilder } = require('discord.js');
const {
  ensureGuildSettings,
  createBattle,
  setBattleMessageId,
  getBattle,
  getBattleVotes,
  endBattle,
  getPanelRoles,
} = require('../../db/database');
const { buildBattleMessage } = require('../../utils/ui');
const { isStaff } = require('../../utils/permissions');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('battle')
    .setDescription('إدارة الراب باتل 1v1 والتصويت الحي')
    .addSubcommand((sub) =>
      sub
        .setName('start')
        .setDescription('إطلاق مواجهة راب باتل 1v1')
        .addUserOption((opt) => opt.setName('mc1').setDescription('الطرف الأول').setRequired(true))
        .addUserOption((opt) => opt.setName('mc2').setDescription('الطرف الثاني').setRequired(true))
        .addStringOption((opt) => opt.setName('topic').setDescription('موضوع الباتل أو عدد البارات').setRequired(true).setMaxLength(200))
        .addIntegerOption((opt) =>
          opt.setName('duration_minutes').setDescription('مدة التصويت بالدقائق (افتراضياً 60)').setMinValue(5).setMaxValue(10080)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('end')
        .setDescription('إنهاء باتل نشط مبكراً وإعلان الفائز')
        .addIntegerOption((opt) => opt.setName('id').setDescription('رقم الباتل (موجود أسفل رسالة الباتل)').setRequired(true).setMinValue(1))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      const mc1 = interaction.options.getUser('mc1');
      const mc2 = interaction.options.getUser('mc2');
      const topic = interaction.options.getString('topic');
      const durationMinutes = interaction.options.getInteger('duration_minutes') || 60;

      if (mc1.id === mc2.id) {
        return interaction.reply(eph({ embeds: [errorEmbed('ما يصير الرابر يتبارز وية نفسه! اختار خصمين مختلفين.')] }));
      }
      if (mc1.bot || mc2.bot) {
        return interaction.reply(eph({ embeds: [errorEmbed('البوتات ما تدخل باتل 😅 اختار أعضاء حقيقيين.')] }));
      }

      const settings = ensureGuildSettings(interaction.guild.id);
      const targetChannel =
        (settings.battle_channel && interaction.guild.channels.cache.get(settings.battle_channel)) || interaction.channel;

      const endsAt = Date.now() + durationMinutes * 60 * 1000;
      const battleId = createBattle({
        guildId: interaction.guild.id,
        channelId: targetChannel.id,
        mc1Id: mc1.id,
        mc2Id: mc2.id,
        topic,
        creatorId: interaction.user.id,
        endsAt,
      });

      const battle = getBattle(battleId);
      const votes = getBattleVotes(battleId);
      const payload = buildBattleMessage(battle, votes);

      const panelRoles = getPanelRoles(interaction.guild.id);
      const pingCypherId = panelRoles.ping_cypher;
      payload.content = pingCypherId && interaction.guild.roles.cache.has(pingCypherId)
        ? `<@&${pingCypherId}> — مواجهة جديدة بين ${mc1} و ${mc2}! ⚔️`
        : `مواجهة جديدة بين ${mc1} و ${mc2}! ⚔️`;

      const msg = await targetChannel.send(payload);
      setBattleMessageId(battleId, msg.id);

      return interaction.reply(
        eph({ embeds: [successEmbed(`تم إطلاق الباتل **#${battleId}** في ${targetChannel}!`)] })
      );
    }

    if (sub === 'end') {
      const battleId = interaction.options.getInteger('id');
      const battle = getBattle(battleId);
      if (!battle || battle.guild_id !== interaction.guild.id) {
        return interaction.reply(eph({ embeds: [errorEmbed('ما لقيت باتل بهذا الرقم بالسيرفر.')] }));
      }
      if (battle.status === 'ended') {
        return interaction.reply(eph({ embeds: [errorEmbed('هذا الباتل منتهي مسبقاً.')] }));
      }
      if (battle.creator_id !== interaction.user.id && !isStaff(interaction.member)) {
        return interaction.reply(eph({ embeds: [errorEmbed('بس منشئ الباتل أو الإدارة يقدر ينهيه مبكراً.')] }));
      }

      endBattle(battleId);
      const updated = getBattle(battleId);
      const votes = getBattleVotes(battleId);

      const channel = interaction.guild.channels.cache.get(battle.channel_id);
      if (channel && battle.message_id) {
        const msg = await channel.messages.fetch(battle.message_id).catch(() => null);
        if (msg) await msg.edit(buildBattleMessage(updated, votes)).catch(() => {});
      }

      return interaction.reply(eph({ embeds: [successEmbed(`تم إنهاء الباتل **#${battleId}** وإعلان النتيجة.`)] }));
    }
  },
};
