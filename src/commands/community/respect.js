const { SlashCommandBuilder } = require('discord.js');
const { giveRespect } = require('../../db/database');
const { successEmbed, errorEmbed, formatDurationMs, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('respect')
    .setDescription('اعطي نقطة احترام (Respect) لرابر أو بروديوسر أو عضو مبدع')
    .addUserOption((opt) => opt.setName('user').setDescription('العضو المستحق').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.bot) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما تقدر تعطي ريسبكت لبوت!')] }));
    }
    if (target.id === interaction.user.id) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما تقدر تعطي ريسبكت لنفسك 😅')] }));
    }

    const result = giveRespect(interaction.guild.id, interaction.user.id, target.id);
    if (!result.ok) {
      return interaction.reply(
        eph({
          embeds: [
            errorEmbed(`تقدر تعطي ريسبكت جديد بعد **${formatDurationMs(result.remainingMs)}**.`),
          ],
        })
      );
    }

    await interaction.reply({
      embeds: [
        successEmbed(
          `${interaction.user} عطى 💯 **Respect** إلى ${target}!\nإجمالي الريسبكت عند ${target.username}: **${result.respect}**`,
          '💯 ريسبكت مستحق!'
        ),
      ],
    });
  },
};
