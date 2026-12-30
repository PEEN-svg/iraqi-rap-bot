const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget, botCanManageTarget } = require('../../utils/permissions');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('حظر عضو من السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('السبب').setMaxLength(300))
    .addIntegerOption((opt) =>
      opt.setName('delete_days').setDescription('حذف رسائله لآخر كم يوم؟ (0-7)').setMinValue(0).setMaxValue(7)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'لم يُذكر سبب';
    const deleteDays = interaction.options.getInteger('delete_days') || 0;
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (target) {
      const check = canModerateTarget(interaction.member, target);
      if (!check.ok) return interaction.reply(eph({ embeds: [errorEmbed(check.reason)] }));
      if (!botCanManageTarget(interaction.guild, target) || !target.bannable) {
        return interaction.reply(eph({ embeds: [errorEmbed('ما عندي صلاحية لحظر هذا العضو (تأكد أن رول البوت أعلى منه).')] }));
      }
    }

    await interaction.guild.members.ban(user.id, {
      reason: `${interaction.user.tag}: ${reason}`,
      deleteMessageSeconds: deleteDays * 86400,
    });

    await interaction.reply({ embeds: [successEmbed(`تم حظر **${user.tag}**.\n**السبب:** ${reason}`, '🔨 تم الحظر')] });
    await sendLog(interaction.guild, {
      title: '🔨 حظر عضو (Ban)',
      color: COLORS.CRIMSON,
      fields: [
        { name: 'العضو', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
        { name: 'السبب', value: reason },
      ],
    });
  },
};
