const { SlashCommandBuilder } = require('discord.js');
const { TRACK_GENRES } = require('../../config/constants');
const { ensureGuildSettings, createDrop, setDropMessageId, getDrop, getDropVoteCounts, getPanelRoles } = require('../../db/database');
const { buildDropMessage } = require('../../utils/ui');
const { successEmbed, errorEmbed, isValidHttpUrl, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('drop')
    .setDescription('نشر تراك أو بيت جديد في روم الدروبات مع تقييم وثريد تعليقات')
    .addStringOption((opt) => opt.setName('title').setDescription('اسم التراك أو البيت').setRequired(true).setMaxLength(120))
    .addStringOption((opt) => opt.setName('artist').setDescription('اسم الفنان / المشاركين (Feat)').setRequired(true).setMaxLength(120))
    .addStringOption((opt) => opt.setName('url').setDescription('رابط التراك (YouTube / SoundCloud / Spotify)').setRequired(true))
    .addStringOption((opt) =>
      opt.setName('genre').setDescription('نوع/ستايل التراك').setRequired(true).addChoices(...TRACK_GENRES)
    )
    .addStringOption((opt) => opt.setName('cover').setDescription('رابط صورة الكفر (اختياري)')),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const artist = interaction.options.getString('artist');
    const url = interaction.options.getString('url');
    const genre = interaction.options.getString('genre');
    const cover = interaction.options.getString('cover');

    if (!isValidHttpUrl(url)) {
      return interaction.reply(eph({ embeds: [errorEmbed('رابط التراك غير صالح. لازم يبدأ بـ `http://` أو `https://`.')] }));
    }
    if (cover && !isValidHttpUrl(cover)) {
      return interaction.reply(eph({ embeds: [errorEmbed('رابط الكفر غير صالح. لازم يبدأ بـ `http://` أو `https://`.')] }));
    }

    const settings = ensureGuildSettings(interaction.guild.id);
    const targetChannel =
      (settings.drops_channel && interaction.guild.channels.cache.get(settings.drops_channel)) || interaction.channel;

    const dropId = createDrop({
      guildId: interaction.guild.id,
      channelId: targetChannel.id,
      authorId: interaction.user.id,
      title,
      artist,
      url,
      genre,
    });

    const drop = getDrop(dropId);
    const counts = getDropVoteCounts(dropId);
    const payload = buildDropMessage(drop, counts, cover);

    const panelRoles = getPanelRoles(interaction.guild.id);
    const pingDropsId = panelRoles.ping_drops;
    if (pingDropsId && interaction.guild.roles.cache.has(pingDropsId)) {
      payload.content = `<@&${pingDropsId}>`;
    }

    const msg = await targetChannel.send(payload);
    setDropMessageId(dropId, msg.id);

    // Automatically open a discussion thread for community feedback
    if (typeof msg.startThread === 'function') {
      await msg
        .startThread({
          name: `آراءكم: ${title}`.slice(0, 95),
          autoArchiveDuration: 1440,
        })
        .catch(() => {});
    }

    await interaction.reply(eph({ embeds: [successEmbed(`تم نشر دروب **${title}** في ${targetChannel}! 🔥`)] }));
  },
};
