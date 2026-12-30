const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { resolveOwnerUser } = require('../../utils/owner');
const { getUserRank } = require('../../db/database');
const { getRankForLevel, COLORS } = require('../../config/constants');
const { baseEmbed, errorEmbed, isValidHttpUrl } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('owner')
    .setDescription('عرض الملف الشخصي لمالك ومطور البوت المرتبط بالتوكن'),

  async execute(interaction) {
    await interaction.deferReply();
    const owner = await resolveOwnerUser(interaction.client, interaction.guild);

    if (!owner) {
      return interaction.editReply({
        embeds: [errorEmbed('تعذر تحديد حساب المالك. أضف `OWNER_ID` في متغيرات البيئة (Environment Variables).')],
      });
    }

    const member = await interaction.guild.members.fetch(owner.id).catch(() => null);
    const stats = getUserRank(interaction.guild.id, owner.id);
    const rank = getRankForLevel(stats.level);

    const title = process.env.OWNER_TITLE?.trim() || 'مؤسس ومطور البوت';
    const bio =
      process.env.OWNER_BIO?.trim() ||
      'مربوط مباشرة بهذا البوت عبر Discord Application & Bot Token الرسمي.';

    const profileUrl = `https://discord.com/users/${owner.id}`;
    const embed = baseEmbed(owner.accentColor || member?.displayColor || COLORS.PRIMARY)
      .setTitle(`👑 ${owner.globalName || owner.username} — ${title}`)
      .setDescription(`${owner} (\`${owner.username}\`)\n\n${bio}`)
      .setThumbnail(owner.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: '🆔 المعرّف', value: `\`${owner.id}\``, inline: true },
        { name: '📅 إنشاء الحساب', value: `<t:${Math.floor(owner.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '🎤 الرتبة بالساحة', value: rank.name, inline: true },
        { name: '⭐ المستوى', value: `لفل **${stats.level}** (#${stats.position})`, inline: true },
        { name: '💯 الريسبكت', value: `**${stats.respect}**`, inline: true },
        {
          name: '🤖 البوت المرتبط',
          value: `${interaction.client.user}`,
          inline: true,
        }
      );

    const bannerUrl = owner.bannerURL({ size: 1024 });
    if (bannerUrl) {
      embed.setImage(bannerUrl);
    }

    const buttons = [
      new ButtonBuilder()
        .setLabel('افتح الملف الشخصي')
        .setEmoji('👤')
        .setStyle(ButtonStyle.Link)
        .setURL(profileUrl),
    ];

    const socialLinks = [
      { env: 'OWNER_YOUTUBE', label: 'YouTube', emoji: '▶️' },
      { env: 'OWNER_INSTAGRAM', label: 'Instagram', emoji: '📸' },
      { env: 'OWNER_SPOTIFY', label: 'Spotify', emoji: '🎧' },
    ];

    for (const s of socialLinks) {
      const url = process.env[s.env]?.trim();
      if (url && isValidHttpUrl(url)) {
        buttons.push(new ButtonBuilder().setLabel(s.label).setEmoji(s.emoji).setStyle(ButtonStyle.Link).setURL(url));
      }
    }

    const row = new ActionRowBuilder().addComponents(buttons.slice(0, 5));
    await interaction.editReply({ embeds: [embed], components: [row] });
  },
};
