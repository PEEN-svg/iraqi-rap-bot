const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget, botCanManageTarget } = require('../../utils/permissions');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('كتم عضو مؤقتاً (ميوت)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true))
    .addIntegerOption((opt) =>
      opt.setName('minutes').setDescription('مدة الكتم بالدقائق (1 إلى 40320)').setRequired(true).setMinValue(1).setMaxValue(40320)
    )
    .addStringOption((opt) => opt.setName('reason').setDescription('السبب').setMaxLength(300)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const minutes = interaction.options.getInteger('minutes');
    const reason = interaction.options.getString('reason') || 'لم يُذكر سبب';
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);

    const check = canModerateTarget(interaction.member, target);
    if (!check.ok) return interaction.reply(eph({ embeds: [errorEmbed(check.reason)] }));
    if (!botCanManageTarget(interaction.guild, target) || !target.moderatable) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما عندي صلاحية لكتم هذا العضو.')] }));
    }

    await target.timeout(minutes * 60 * 1000, `${interaction.user.tag}: ${reason}`);

    await interaction.reply({
      embeds: [successEmbed(`تم كتم **${user.tag}** لمدة **${minutes} دقيقة**.\n**السبب:** ${reason}`, '🔇 تم الكتم')],
    });
    await sendLog(interaction.guild, {
      title: '🔇 كتم مؤقت (Timeout)',
      color: COLORS.WARNING,
      fields: [
        { name: 'العضو', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'المدة', value: `${minutes} دقيقة`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
        { name: 'السبب', value: reason },
      ],
    });
  },
};
