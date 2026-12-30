const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget, botCanManageTarget } = require('../../utils/permissions');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('فك الكتم المؤقت عن عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);

    const check = canModerateTarget(interaction.member, target);
    if (!check.ok) return interaction.reply(eph({ embeds: [errorEmbed(check.reason)] }));
    if (!botCanManageTarget(interaction.guild, target) || !target.moderatable) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما عندي صلاحية لفك الكتم عن هذا العضو.')] }));
    }

    await target.timeout(null, `Unmuted by ${interaction.user.tag}`);

    await interaction.reply({ embeds: [successEmbed(`تم فك الكتم عن **${user.tag}**.`, '🔊 تم فك الكتم')] });
    await sendLog(interaction.guild, {
      title: '🔊 فك كتم (Untimeout)',
      color: COLORS.SUCCESS,
      fields: [
        { name: 'العضو', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
      ],
    });
  },
};
