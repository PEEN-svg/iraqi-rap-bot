const { SlashCommandBuilder } = require('discord.js');
const { getUserRank } = require('../../db/database');
const { getRankForLevel, xpForNextLevel, COLORS } = require('../../config/constants');
const { baseEmbed, progressBar } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('عرض بطاقة المستوى والرتبة بساحة الراب العراقي')
    .addUserOption((opt) => opt.setName('user').setDescription('العضو (افتراضياً أنت)')),

  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const stats = getUserRank(interaction.guild.id, user.id);
    const needed = xpForNextLevel(stats.level);
    const rank = getRankForLevel(stats.level);
    const bar = progressBar(stats.xp, needed, 14);
    const percent = Math.round((stats.xp / needed) * 100);

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`🎤 بطاقة رانك: ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setDescription(`**الرتبة:** ${rank.name}\n\`${bar}\` **${percent}%**`)
      .addFields(
        { name: '🏅 الترتيب', value: `**#${stats.position}**`, inline: true },
        { name: '⭐ المستوى', value: `**${stats.level}**`, inline: true },
        { name: '✨ الخبرة (XP)', value: `**${stats.xp} / ${needed}**`, inline: true },
        { name: '💬 الرسائل', value: `**${stats.messages}**`, inline: true },
        { name: '🎙️ وقت الصوت', value: `**${stats.voice_minutes} د**`, inline: true },
        { name: '💯 الريسبكت', value: `**${stats.respect}**`, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
