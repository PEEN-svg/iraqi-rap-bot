const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { addWarning, getWarnings } = require('../../db/database');
const { canModerateTarget } = require('../../utils/permissions');
const { warningEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('إعطاء تحذير لعضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('سبب التحذير').setRequired(true).setMaxLength(300)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');
    const target = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (target) {
      const check = canModerateTarget(interaction.member, target);
      if (!check.ok) return interaction.reply(eph({ embeds: [errorEmbed(check.reason)] }));
    }

    const warnId = addWarning(interaction.guild.id, user.id, interaction.user.id, reason);
    const total = getWarnings(interaction.guild.id, user.id).length;

    await user
      .send({
        embeds: [
          warningEmbed(
            `تلقيت تحذيراً في سيرفر **${interaction.guild.name}**.\n**السبب:** ${reason}\n**إجمالي تحذيراتك:** ${total}`,
            '⚠️ تحذير إداري'
          ),
        ],
      })
      .catch(() => {});

    await interaction.reply({
      embeds: [
        warningEmbed(
          `تم تحذير ${user} (تحذير #${warnId}).\n**السبب:** ${reason}\n**إجمالي التحذيرات:** **${total}**`,
          '⚠️ تم تسجيل التحذير'
        ),
      ],
    });

    await sendLog(interaction.guild, {
      title: `⚠️ تحذير جديد (#${warnId})`,
      color: COLORS.WARNING,
      fields: [
        { name: 'العضو', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
        { name: 'الإجمالي', value: `${total}`, inline: true },
        { name: 'السبب', value: reason },
      ],
    });
  },
};
