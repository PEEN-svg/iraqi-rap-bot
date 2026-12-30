const { EmbedBuilder, MessageFlags } = require('discord.js');
const { COLORS } = require('../config/constants');

function baseEmbed(color = COLORS.PRIMARY) {
  return new EmbedBuilder()
    .setColor(color)
    .setFooter({ text: 'ساحة الراب العراقي | Iraqi Rap System' })
    .setTimestamp();
}

function successEmbed(description, title = '✅ تم بنجاح') {
  return baseEmbed(COLORS.SUCCESS).setTitle(title).setDescription(description);
}

function errorEmbed(description, title = '❌ خطأ') {
  return baseEmbed(COLORS.CRIMSON).setTitle(title).setDescription(description);
}

function warningEmbed(description, title = '⚠️ تنبيه') {
  return baseEmbed(COLORS.WARNING).setTitle(title).setDescription(description);
}

function infoEmbed(description, title = 'ℹ️ معلومات') {
  return baseEmbed(COLORS.INFO).setTitle(title).setDescription(description);
}

function progressBar(current, total, size = 12) {
  if (total <= 0) return '█'.repeat(size);
  const ratio = Math.max(0, Math.min(1, current / total));
  const filled = Math.round(ratio * size);
  return '█'.repeat(filled) + '░'.repeat(size - filled);
}

function formatDurationMs(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours} ساعة`);
  if (minutes > 0) parts.push(`${minutes} دقيقة`);
  if (seconds > 0 && hours === 0) parts.push(`${seconds} ثانية`);
  return parts.join(' و ') || 'لحظات';
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function eph(payload) {
  return { ...payload, flags: MessageFlags.Ephemeral };
}

module.exports = {
  baseEmbed,
  successEmbed,
  errorEmbed,
  warningEmbed,
  infoEmbed,
  progressBar,
  formatDurationMs,
  isValidHttpUrl,
  eph,
};
