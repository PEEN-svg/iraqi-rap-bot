const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { baseEmbed } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('عرض صورة بروفايل عضو بدقة عالية')
    .addUserOption((opt) => opt.setName('user').setDescription('العضو المطلوب')),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const url = user.displayAvatarURL({ size: 1024, extension: 'png' });

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`🖼️ صورة بروفايل: ${user.username}`)
      .setImage(url);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('فتح الصورة الأصلية').setStyle(ButtonStyle.Link).setURL(url)
    );

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
