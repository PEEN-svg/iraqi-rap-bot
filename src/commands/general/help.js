const { SlashCommandBuilder } = require('discord.js');
const { buildHelpMessage } = require('../../utils/ui');
const { eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('عرض قائمة أوامر بوت سستم الراب العراقي'),
  async execute(interaction) {
    await interaction.reply(eph(buildHelpMessage('rap')));
  },
};
