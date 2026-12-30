const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { warningEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('قفل القناة الحالية ومنع الكتابة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addStringOption((opt) => opt.setName('reason').setDescription('سبب القفل')),

  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'قفل مؤقت من الإدارة';
    await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
      SendMessages: false,
    });
    await interaction.reply({
      embeds: [warningEmbed(`تم قفل هذه القناة.\n**السبب:** ${reason}`, '🔒 القناة مقفولة')],
    });
  },
};
