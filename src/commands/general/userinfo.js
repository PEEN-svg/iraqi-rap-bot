const { SlashCommandBuilder } = require('discord.js');
const { baseEmbed } = require('../../utils/embeds');
const { getUserRank } = require('../../db/database');
const { getRankForLevel, COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('عرض معلومات عضو بالسيرفر')
    .addUserOption((opt) => opt.setName('user').setDescription('العضو المطلوب')),
  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    const stats = getUserRank(interaction.guild.id, user.id);
    const rank = getRankForLevel(stats.level);

    const roles = member
      ? member.roles.cache
          .filter((r) => r.id !== interaction.guild.id)
          .sort((a, b) => b.position - a.position)
          .map((r) => `${r}`)
          .slice(0, 10)
          .join(' ') || 'لا توجد رولات'
      : 'خارج السيرفر';

    const embed = baseEmbed(member?.displayColor || COLORS.PRIMARY)
      .setTitle(`👤 معلومات: ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 المعرّف', value: `\`${user.id}\``, inline: true },
        { name: '🎤 الرتبة بالساحة', value: rank.name, inline: true },
        { name: '💯 الريسبكت', value: `**${stats.respect}**`, inline: true },
        { name: '📅 إنشاء الحساب', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        {
          name: '📥 دخول السيرفر',
          value: member?.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'غير متوفر',
          inline: true,
        },
        { name: '📊 المستوى', value: `لفل **${stats.level}** (#${stats.position})`, inline: true },
        { name: '🎭 الرولات', value: roles }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
