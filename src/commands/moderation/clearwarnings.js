const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { clearWarnings } = require('../../db/database');
const { successEmbed, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clearwarnings')
    .setDescription('مسح جميع تحذيرات عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption((opt) => opt.setName('user').setDescription('العضو').setRequired(true)),

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const removed = clearWarnings(interaction.guild.id, user.id);
    await interaction.reply(
      eph({ embeds: [successEmbed(`تم مسح **${removed}** تحذير من سجل **${user.tag}**.`)] })
    );
  },
};
