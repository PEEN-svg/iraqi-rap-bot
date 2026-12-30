const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('تفعيل الوضع البطيء في القناة الحالية')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption((opt) =>
      opt.setName('seconds').setDescription('عدد الثواني (0 لإلغاء الوضع البطيء)').setRequired(true).setMinValue(0).setMaxValue(21600)
    ),

  async execute(interaction) {
    const seconds = interaction.options.getInteger('seconds');
    await interaction.channel.setRateLimitPerUser(seconds);
    await interaction.reply({
      embeds: [
        successEmbed(
          seconds === 0 ? 'تم إلغاء الوضع البطيء.' : `تم ضبط الوضع البطيء على **${seconds} ثانية**.`,
          '🐢 الوضع البطيء'
        ),
      ],
    });
  },
};
