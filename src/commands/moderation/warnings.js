const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getWarnings } = require('../../db/database');
const { baseEmbed, eph } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('عرض سجل تحذيرات عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const warnings = getWarnings(interaction.guild.id, user.id);

    const embed = baseEmbed(warnings.length > 0 ? COLORS.WARNING : COLORS.SUCCESS)
      .setTitle(`📋 تحذيرات: ${user.tag} (${warnings.length})`)
      .setDescription(
        warnings.length > 0
          ? warnings
              .slice(0, 15)
              .map(
                (w) =>
                  `**#${w.id}** — ${w.reason}\n└ المشرف: <@${w.moderator_id}> • <t:${Math.floor(w.created_at / 1000)}:R>`
              )
              .join('\n\n')
          : '✅ سجل نظيف! ما عنده أي تحذير.'
      );

    await interaction.reply(eph({ embeds: [embed] }));
  },
};
