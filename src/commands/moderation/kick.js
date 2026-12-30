const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget, botCanManageTarget } = require('../../utils/permissions');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('طرد عضو من السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('السبب').setMaxLength(300)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'لم يُذكر سبب';
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);

    const check = canModerateTarget(interaction.member, target);
    if (!check.ok) return interaction.reply(eph({ embeds: [errorEmbed(check.reason)] }));
    if (!botCanManageTarget(interaction.guild, target) || !target.kickable) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما عندي صلاحية لطرد هذا العضو.')] }));
    }

    await target.kick(`${interaction.user.tag}: ${reason}`);

    await interaction.reply({ embeds: [successEmbed(`تم طرد **${user.tag}**.\n**السبب:** ${reason}`, '👢 تم الطرد')] });
    await sendLog(interaction.guild, {
      title: '👢 طرد عضو (Kick)',
      color: COLORS.WARNING,
      fields: [
        { name: 'العضو', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
        { name: 'السبب', value: reason },
      ],
    });
  },
};
