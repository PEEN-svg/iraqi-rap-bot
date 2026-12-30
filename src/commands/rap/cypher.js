const { SlashCommandBuilder } = require('discord.js');
const { CYPHER_PROMPTS, COLORS } = require('../../config/constants');
const { baseEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cypher')
    .setDescription('توليد فكرة وموضوع سايفر أو فريستايل جاهز')
    .addSubcommand((sub) =>
      sub.setName('prompt').setDescription('اعطيني موضوع وقافية وBPM لفريستايل أو سايفر جديد')
    ),

  async execute(interaction) {
    const prompt = CYPHER_PROMPTS[Math.floor(Math.random() * CYPHER_PROMPTS.length)];

    const embed = baseEmbed(COLORS.PURPLE)
      .setTitle('🎙️ تحدي السايفر العشوائي!')
      .setDescription(`**الموضوع:** ${prompt.topic}`)
      .addFields(
        { name: '📝 قافية مقترحة', value: `\`${prompt.rhyme}\``, inline: true },
        { name: '🥁 الإيقاع (BPM)', value: `\`${prompt.bpm}\``, inline: true },
        { name: '📏 المطلوب', value: `\`${prompt.bars}\``, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
