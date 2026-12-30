const { ensureGuildSettings } = require('../db/database');
const { baseEmbed } = require('./embeds');
const { COLORS } = require('../config/constants');

async function sendLog(guild, { title, description, color = COLORS.INFO, fields = [], channelKey = 'log_channel', thumbnail = null, files = [] }) {
  try {
    const settings = ensureGuildSettings(guild.id);
    const channelId = settings[channelKey] || settings.log_channel;
    if (!channelId) return false;

    const channel = guild.channels.cache.get(channelId) || (await guild.channels.fetch(channelId).catch(() => null));
    if (!channel || !channel.isTextBased()) return false;

    const embed = baseEmbed(color).setTitle(title);
    if (description) embed.setDescription(description);
    if (fields.length > 0) embed.addFields(fields);
    if (thumbnail) embed.setThumbnail(thumbnail);

    await channel.send({ embeds: [embed], files });
    return true;
  } catch (err) {
    console.error(`[LOG ERROR] Failed to log in guild ${guild?.id}:`, err.message);
    return false;
  }
}

module.exports = { sendLog };
