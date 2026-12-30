const { SlashCommandBuilder } = require('discord.js');
const { baseEmbed } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('فحص سرعة استجابة البوت'),
  async execute(interaction) {
    const sent = await interaction.reply({
      embeds: [baseEmbed(COLORS.INFO).setDescription('⏳ جاري فحص الاتصال...')],
      withResponse: true,
    });
    const message = sent.resource.message;
    const roundtrip = message.createdTimestamp - interaction.createdTimestamp;
    const wsPing = interaction.client.ws.ping;

    await interaction.editReply({
      embeds: [
        baseEmbed(COLORS.SUCCESS)
          .setTitle('🏓 بونج! البوت شغال تمام')
          .addFields(
            { name: 'سرعة الاستجابة', value: `\`${roundtrip}ms\``, inline: true },
            { name: 'اتصال دسكورد (WS)', value: `\`${wsPing}ms\``, inline: true }
          ),
      ],
    });
  },
};
