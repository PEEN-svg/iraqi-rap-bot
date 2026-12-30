const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { xpForNextLevel } = require('../config/constants');

let db;

function initDatabase(customPath) {
  const dbPath = customPath || process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'iraqi_rap.sqlite');
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS guild_settings (
      guild_id TEXT PRIMARY KEY,
      welcome_channel TEXT,
      leave_channel TEXT,
      log_channel TEXT,
      drops_channel TEXT,
      battle_channel TEXT,
      ticket_category TEXT,
      ticket_log_channel TEXT,
      staff_role TEXT,
      auto_role TEXT,
      verify_role TEXT,
      voice_generator_channel TEXT,
      voice_category TEXT,
      anti_invite INTEGER DEFAULT 1,
      anti_spam INTEGER DEFAULT 1,
      xp_enabled INTEGER DEFAULT 1,
      ticket_counter INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS role_panels (
      guild_id TEXT NOT NULL,
      role_key TEXT NOT NULL,
      role_id TEXT NOT NULL,
      PRIMARY KEY (guild_id, role_key)
    );

    CREATE TABLE IF NOT EXISTS users (
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      xp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 0,
      messages INTEGER DEFAULT 0,
      voice_minutes INTEGER DEFAULT 0,
      respect INTEGER DEFAULT 0,
      last_respect_at INTEGER DEFAULT 0,
      PRIMARY KEY (guild_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS warnings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      moderator_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tickets (
      channel_id TEXT PRIMARY KEY,
      guild_id TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT DEFAULT 'open',
      claimed_by TEXT,
      ticket_number INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS temp_voices (
      channel_id TEXT PRIMARY KEY,
      guild_id TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS drops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      message_id TEXT,
      author_id TEXT NOT NULL,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      url TEXT NOT NULL,
      genre TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS drop_votes (
      drop_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      vote_type TEXT NOT NULL,
      PRIMARY KEY (drop_id, user_id, vote_type),
      FOREIGN KEY (drop_id) REFERENCES drops(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS battles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      channel_id TEXT NOT NULL,
      message_id TEXT,
      mc1_id TEXT NOT NULL,
      mc2_id TEXT NOT NULL,
      topic TEXT NOT NULL,
      creator_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      ends_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS battle_votes (
      battle_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      choice TEXT NOT NULL,
      PRIMARY KEY (battle_id, user_id),
      FOREIGN KEY (battle_id) REFERENCES battles(id) ON DELETE CASCADE
    );
  `);

  return db;
}

function getDb() {
  if (!db) {
    initDatabase();
  }
  return db;
}

// ---------- Guild Settings ----------

function ensureGuildSettings(guildId) {
  const conn = getDb();
  conn.prepare('INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)').run(guildId);
  return conn.prepare('SELECT * FROM guild_settings WHERE guild_id = ?').get(guildId);
}

const ALLOWED_SETTING_COLUMNS = new Set([
  'welcome_channel',
  'leave_channel',
  'log_channel',
  'drops_channel',
  'battle_channel',
  'ticket_category',
  'ticket_log_channel',
  'staff_role',
  'auto_role',
  'verify_role',
  'voice_generator_channel',
  'voice_category',
  'anti_invite',
  'anti_spam',
  'xp_enabled',
]);

function updateGuildSetting(guildId, key, value) {
  if (!ALLOWED_SETTING_COLUMNS.has(key)) {
    throw new Error(`Invalid guild setting key: ${key}`);
  }
  ensureGuildSettings(guildId);
  getDb().prepare(`UPDATE guild_settings SET ${key} = ? WHERE guild_id = ?`).run(value, guildId);
  return ensureGuildSettings(guildId);
}

function incrementTicketCounter(guildId) {
  ensureGuildSettings(guildId);
  const conn = getDb();
  conn.prepare('UPDATE guild_settings SET ticket_counter = ticket_counter + 1 WHERE guild_id = ?').run(guildId);
  return conn.prepare('SELECT ticket_counter FROM guild_settings WHERE guild_id = ?').get(guildId).ticket_counter;
}

// ---------- Role Panels ----------

function setPanelRole(guildId, roleKey, roleId) {
  getDb()
    .prepare(
      'INSERT INTO role_panels (guild_id, role_key, role_id) VALUES (?, ?, ?) ON CONFLICT(guild_id, role_key) DO UPDATE SET role_id = excluded.role_id'
    )
    .run(guildId, roleKey, roleId);
}

function getPanelRoles(guildId) {
  const rows = getDb().prepare('SELECT role_key, role_id FROM role_panels WHERE guild_id = ?').all(guildId);
  const map = {};
  for (const row of rows) {
    map[row.role_key] = row.role_id;
  }
  return map;
}

// ---------- Users / XP / Respect ----------

function ensureUser(guildId, userId) {
  const conn = getDb();
  conn.prepare('INSERT OR IGNORE INTO users (guild_id, user_id) VALUES (?, ?)').run(guildId, userId);
  return conn.prepare('SELECT * FROM users WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
}

function addXp(guildId, userId, amount, isMessage = true) {
  const user = ensureUser(guildId, userId);
  let xp = user.xp + amount;
  let level = user.level;
  let leveledUp = false;

  while (xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  const messages = isMessage ? user.messages + 1 : user.messages;
  getDb()
    .prepare('UPDATE users SET xp = ?, level = ?, messages = ? WHERE guild_id = ? AND user_id = ?')
    .run(xp, level, messages, guildId, userId);

  return { xp, level, messages, leveledUp, previousLevel: user.level };
}

function addVoiceMinutes(guildId, userId, minutes) {
  if (minutes <= 0) return null;
  ensureUser(guildId, userId);
  getDb()
    .prepare('UPDATE users SET voice_minutes = voice_minutes + ? WHERE guild_id = ? AND user_id = ?')
    .run(minutes, guildId, userId);
  return addXp(guildId, userId, minutes * 8, false);
}

function getUserRank(guildId, userId) {
  const user = ensureUser(guildId, userId);
  const higher = getDb()
    .prepare(
      'SELECT COUNT(*) AS count FROM users WHERE guild_id = ? AND (level > ? OR (level = ? AND xp > ?))'
    )
    .get(guildId, user.level, user.level, user.xp);
  return { ...user, position: higher.count + 1 };
}

function getLeaderboard(guildId, sortBy = 'xp', limit = 10) {
  if (sortBy === 'respect') {
    return getDb()
      .prepare('SELECT * FROM users WHERE guild_id = ? AND respect > 0 ORDER BY respect DESC, level DESC LIMIT ?')
      .all(guildId, limit);
  }
  return getDb()
    .prepare('SELECT * FROM users WHERE guild_id = ? ORDER BY level DESC, xp DESC LIMIT ?')
    .all(guildId, limit);
}

function giveRespect(guildId, fromUserId, toUserId, cooldownMs = 12 * 60 * 60 * 1000) {
  const sender = ensureUser(guildId, fromUserId);
  const now = Date.now();
  const remaining = sender.last_respect_at + cooldownMs - now;
  if (remaining > 0) {
    return { ok: false, remainingMs: remaining };
  }

  ensureUser(guildId, toUserId);
  const conn = getDb();
  conn
    .prepare('UPDATE users SET last_respect_at = ? WHERE guild_id = ? AND user_id = ?')
    .run(now, guildId, fromUserId);
  conn
    .prepare('UPDATE users SET respect = respect + 1 WHERE guild_id = ? AND user_id = ?')
    .run(guildId, toUserId);

  const updated = ensureUser(guildId, toUserId);
  return { ok: true, respect: updated.respect };
}

// ---------- Warnings ----------

function addWarning(guildId, userId, moderatorId, reason) {
  const res = getDb()
    .prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(guildId, userId, moderatorId, reason, Date.now());
  return Number(res.lastInsertRowid);
}

function getWarnings(guildId, userId) {
  return getDb()
    .prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC')
    .all(guildId, userId);
}

function clearWarnings(guildId, userId) {
  const res = getDb().prepare('DELETE FROM warnings WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
  return res.changes;
}

// ---------- Tickets ----------

function createTicket({ channelId, guildId, ownerId, type, ticketNumber }) {
  getDb()
    .prepare(
      'INSERT INTO tickets (channel_id, guild_id, owner_id, type, status, ticket_number, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(channelId, guildId, ownerId, type, 'open', ticketNumber, Date.now());
}

function getTicketByChannel(channelId) {
  return getDb().prepare('SELECT * FROM tickets WHERE channel_id = ?').get(channelId);
}

function getOpenTicketForUser(guildId, ownerId, type) {
  return getDb()
    .prepare("SELECT * FROM tickets WHERE guild_id = ? AND owner_id = ? AND type = ? AND status = 'open'")
    .get(guildId, ownerId, type);
}

function claimTicket(channelId, staffId) {
  getDb().prepare('UPDATE tickets SET claimed_by = ? WHERE channel_id = ?').run(staffId, channelId);
}

function closeTicket(channelId) {
  getDb().prepare("UPDATE tickets SET status = 'closed' WHERE channel_id = ?").run(channelId);
}

// ---------- Temp Voices ----------

function registerTempVoice(channelId, guildId, ownerId) {
  getDb()
    .prepare('INSERT OR REPLACE INTO temp_voices (channel_id, guild_id, owner_id, created_at) VALUES (?, ?, ?, ?)')
    .run(channelId, guildId, ownerId, Date.now());
}

function getTempVoice(channelId) {
  return getDb().prepare('SELECT * FROM temp_voices WHERE channel_id = ?').get(channelId);
}

function getTempVoiceByOwner(guildId, ownerId) {
  return getDb().prepare('SELECT * FROM temp_voices WHERE guild_id = ? AND owner_id = ?').get(guildId, ownerId);
}

function deleteTempVoice(channelId) {
  getDb().prepare('DELETE FROM temp_voices WHERE channel_id = ?').run(channelId);
}

// ---------- Drops ----------

function createDrop({ guildId, channelId, messageId = null, authorId, title, artist, url, genre }) {
  const res = getDb()
    .prepare(
      'INSERT INTO drops (guild_id, channel_id, message_id, author_id, title, artist, url, genre, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(guildId, channelId, messageId, authorId, title, artist, url, genre, Date.now());
  return Number(res.lastInsertRowid);
}

function setDropMessageId(dropId, messageId) {
  getDb().prepare('UPDATE drops SET message_id = ? WHERE id = ?').run(messageId, dropId);
}

function getDrop(dropId) {
  return getDb().prepare('SELECT * FROM drops WHERE id = ?').get(dropId);
}

function toggleDropVote(dropId, userId, voteType) {
  const conn = getDb();
  const exists = conn
    .prepare('SELECT 1 FROM drop_votes WHERE drop_id = ? AND user_id = ? AND vote_type = ?')
    .get(dropId, userId, voteType);

  if (exists) {
    conn.prepare('DELETE FROM drop_votes WHERE drop_id = ? AND user_id = ? AND vote_type = ?').run(dropId, userId, voteType);
  } else {
    conn.prepare('INSERT INTO drop_votes (drop_id, user_id, vote_type) VALUES (?, ?, ?)').run(dropId, userId, voteType);
  }

  return getDropVoteCounts(dropId);
}

function getDropVoteCounts(dropId) {
  const rows = getDb()
    .prepare('SELECT vote_type, COUNT(*) AS count FROM drop_votes WHERE drop_id = ? GROUP BY vote_type')
    .all(dropId);
  const counts = { fire: 0, respect: 0 };
  for (const row of rows) {
    counts[row.vote_type] = row.count;
  }
  return counts;
}

// ---------- Battles ----------

function createBattle({ guildId, channelId, messageId = null, mc1Id, mc2Id, topic, creatorId, endsAt }) {
  const res = getDb()
    .prepare(
      'INSERT INTO battles (guild_id, channel_id, message_id, mc1_id, mc2_id, topic, creator_id, status, ends_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(guildId, channelId, messageId, mc1Id, mc2Id, topic, creatorId, 'active', endsAt, Date.now());
  return Number(res.lastInsertRowid);
}

function setBattleMessageId(battleId, messageId) {
  getDb().prepare('UPDATE battles SET message_id = ? WHERE id = ?').run(messageId, battleId);
}

function getBattle(battleId) {
  return getDb().prepare('SELECT * FROM battles WHERE id = ?').get(battleId);
}

function getExpiredBattles() {
  return getDb()
    .prepare("SELECT * FROM battles WHERE status = 'active' AND ends_at <= ?")
    .all(Date.now());
}

function voteBattle(battleId, userId, choice) {
  getDb()
    .prepare(
      'INSERT INTO battle_votes (battle_id, user_id, choice) VALUES (?, ?, ?) ON CONFLICT(battle_id, user_id) DO UPDATE SET choice = excluded.choice'
    )
    .run(battleId, userId, choice);
  return getBattleVotes(battleId);
}

function getBattleVotes(battleId) {
  const rows = getDb()
    .prepare('SELECT choice, COUNT(*) AS count FROM battle_votes WHERE battle_id = ? GROUP BY choice')
    .all(battleId);
  const votes = { mc1: 0, mc2: 0 };
  for (const row of rows) {
    if (row.choice === 'mc1') votes.mc1 = row.count;
    if (row.choice === 'mc2') votes.mc2 = row.count;
  }
  return votes;
}

function endBattle(battleId) {
  getDb().prepare("UPDATE battles SET status = 'ended' WHERE id = ?").run(battleId);
}

module.exports = {
  initDatabase,
  getDb,
  ensureGuildSettings,
  updateGuildSetting,
  incrementTicketCounter,
  setPanelRole,
  getPanelRoles,
  ensureUser,
  addXp,
  addVoiceMinutes,
  getUserRank,
  getLeaderboard,
  giveRespect,
  addWarning,
  getWarnings,
  clearWarnings,
  createTicket,
  getTicketByChannel,
  getOpenTicketForUser,
  claimTicket,
  closeTicket,
  registerTempVoice,
  getTempVoice,
  getTempVoiceByOwner,
  deleteTempVoice,
  createDrop,
  setDropMessageId,
  getDrop,
  toggleDropVote,
  getDropVoteCounts,
  createBattle,
  setBattleMessageId,
  getBattle,
  getExpiredBattles,
  voteBattle,
  getBattleVotes,
  endBattle,
};
