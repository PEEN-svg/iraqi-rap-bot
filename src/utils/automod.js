const INVITE_REGEX = /(discord\.(gg|io|me|li)|discordapp\.com\/invite|discord\.com\/invite)\/[a-zA-Z0-9-]+/i;

// Map<`${guildId}:${userId}`, number[]>
const messageTimestamps = new Map();
const SPAM_WINDOW_MS = 5000;
const SPAM_MAX_MESSAGES = 6;

function containsDiscordInvite(content) {
  return INVITE_REGEX.test(content || '');
}

function checkSpam(guildId, userId, now = Date.now()) {
  const key = `${guildId}:${userId}`;
  const recent = (messageTimestamps.get(key) || []).filter((ts) => now - ts <= SPAM_WINDOW_MS);
  recent.push(now);
  messageTimestamps.set(key, recent);

  // Periodic lightweight cleanup to keep memory bounded
  if (messageTimestamps.size > 5000) {
    for (const [k, list] of messageTimestamps) {
      if (list.length === 0 || now - list[list.length - 1] > SPAM_WINDOW_MS * 2) {
        messageTimestamps.delete(k);
      }
    }
  }

  return recent.length >= SPAM_MAX_MESSAGES;
}

function resetSpamHistory(guildId, userId) {
  messageTimestamps.delete(`${guildId}:${userId}`);
}

module.exports = {
  containsDiscordInvite,
  checkSpam,
  resetSpamHistory,
};
