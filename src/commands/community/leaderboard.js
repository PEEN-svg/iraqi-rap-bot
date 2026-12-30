const { SlashCommandBuilder } = require('discord.js');
const { getLeaderboard } = require('../../db/database');
const { getRankForLevel, COLORS } = require('../../config/constants');
const { baseEmbed } = require('../../utils/embeds');

const MEDALS = ['🥇', '🥈', '🥉'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('عرض لوحة المتصدرين بالسيرفر (XP أو Respect)')
    .addStringOption((opt) =>
      opt
        .setName('type')
        .setDescription('نوع التصنيف')
        .addChoices(
          { name: '✨ الخبرة واللفل (XP)', value: 'xp' },
          { name: '💯 الاحترام (Respect)', value: 'respect' }
        )
    ),

  async execute(interaction) {
    const sortBy = interaction.options.getString('type') || 'xp';
    const rows = getLeaderboard(interaction.guild.id, sortBy, 10);

    const description =
      rows.length > 0
        ? rows
            .map((row, idx) => {
              const prefix = MEDALS[idx] || `\`#${idx + 1}\``;
              if (sortBy === 'respect') {
                return `${prefix} <@${row.user_id}> — **${row.respect}** ريسبكت • لفل **${row.level}**`;
              }
              const rank = getRankForLevel(row.level);
              return `${prefix} <@${row.user_id}> — لفل **${row.level}** (${row.xp} XP) • ${rank.name}`;
            })
            .join('\n')
        : 'ماكو بيانات متصدرين بعد. تفاعلوا بالساحة وجمعوا XP وريسبكت!';

    const embed = baseEmbed(sortBy === 'respect' ? COLORS.PURPLE : COLORS.PRIMARY)
      .setTitle(sortBy === 'respect' ? '💯 توب 10 — أكثر الأعضاء احتراماً (Respect)' : '🏆 توب 10 — متصدري ساحة الراب العراقي')
      .setDescription(description)
      .setThumbnail(interaction.guild.iconURL({ size: 256 }) || null);

    await interaction.reply({ embeds: [embed] });
  },
};
