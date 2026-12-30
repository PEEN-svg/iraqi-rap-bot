const test = require('node:test');
const assert = require('node:assert/strict');
const { Collection } = require('discord.js');

const { loadCommands } = require('../src/handlers/commandHandler');
const { loadEvents } = require('../src/handlers/eventHandler');
const db = require('../src/db/database');
const { containsDiscordInvite, checkSpam, resetSpamHistory } = require('../src/utils/automod');
const { isValidHttpUrl, progressBar } = require('../src/utils/embeds');
const {
  buildDropMessage,
  buildBattleMessage,
  buildTicketPanel,
  buildRolesPanel,
  buildVerifyPanel,
  buildHelpMessage,
  buildStudioControls,
} = require('../src/utils/ui');
const { getRankForLevel, ALL_PANEL_ROLES } = require('../src/config/constants');

test('all slash commands load and serialize cleanly for Discord API', () => {
  const client = { commands: new Collection() };
  const serialized = loadCommands(client);

  assert.ok(serialized.length >= 25, `Expected at least 25 commands, got ${serialized.length}`);
  const names = new Set();
  for (const cmd of serialized) {
    assert.ok(cmd.name && /^[a-z0-9_-]{1,32}$/.test(cmd.name), `Invalid command name: ${cmd.name}`);
    assert.ok(cmd.description && cmd.description.length <= 100, `Invalid description on ${cmd.name}`);
    assert.ok(!names.has(cmd.name), `Duplicate command name: ${cmd.name}`);
    names.add(cmd.name);
  }
});

test('all event handlers load properly', () => {
  const registered = [];
  const fakeClient = {
    once: (name, fn) => registered.push({ type: 'once', name, fn }),
    on: (name, fn) => registered.push({ type: 'on', name, fn }),
  };

  const count = loadEvents(fakeClient);
  assert.ok(count >= 8, `Expected at least 8 events, got ${count}`);
  assert.equal(registered.length, count);
});

test('SQLite database lifecycle: settings, XP, respect, warnings, tickets, drops, battles', () => {
  db.initDatabase(':memory:');
  const guildId = '111111111111111111';

  // Settings
  const defaults = db.ensureGuildSettings(guildId);
  assert.equal(defaults.anti_invite, 1);
  assert.equal(defaults.xp_enabled, 1);

  const updated = db.updateGuildSetting(guildId, 'drops_channel', '222222222222222222');
  assert.equal(updated.drops_channel, '222222222222222222');
  assert.throws(() => db.updateGuildSetting(guildId, 'non_existent_col; DROP TABLE users;--', 'x'));

  // XP & Ranks
  const xp1 = db.addXp(guildId, 'u1', 120, true);
  assert.equal(xp1.level, 1);
  assert.equal(xp1.leveledUp, true);
  assert.equal(getRankForLevel(0).badge, 'LVL 0+');
  assert.equal(getRankForLevel(45).badge, 'LVL 45+');

  // Respect & cooldown
  const r1 = db.giveRespect(guildId, 'u1', 'u2');
  assert.equal(r1.ok, true);
  assert.equal(r1.respect, 1);
  const r2 = db.giveRespect(guildId, 'u1', 'u2');
  assert.equal(r2.ok, false);
  assert.ok(r2.remainingMs > 0);

  // Leaderboard
  const lbXp = db.getLeaderboard(guildId, 'xp', 10);
  assert.equal(lbXp[0].user_id, 'u1');
  const lbResp = db.getLeaderboard(guildId, 'respect', 10);
  assert.equal(lbResp[0].user_id, 'u2');

  // Warnings
  const wId = db.addWarning(guildId, 'u2', 'mod1', 'سبام بالشات');
  assert.ok(wId > 0);
  assert.equal(db.getWarnings(guildId, 'u2').length, 1);
  assert.equal(db.clearWarnings(guildId, 'u2'), 1);
  assert.equal(db.getWarnings(guildId, 'u2').length, 0);

  // Tickets
  const num = db.incrementTicketCounter(guildId);
  assert.equal(num, 1);
  db.createTicket({ channelId: 'ch1', guildId, ownerId: 'u1', type: 'support', ticketNumber: num });
  assert.ok(db.getOpenTicketForUser(guildId, 'u1', 'support'));
  db.claimTicket('ch1', 'mod1');
  assert.equal(db.getTicketByChannel('ch1').claimed_by, 'mod1');
  db.closeTicket('ch1');
  assert.equal(db.getOpenTicketForUser(guildId, 'u1', 'support'), undefined);

  // Drops & voting
  const dropId = db.createDrop({
    guildId,
    channelId: 'ch_drop',
    authorId: 'u1',
    title: 'بغداد بالليل',
    artist: 'MC Test',
    url: 'https://youtube.com/watch?v=test',
    genre: 'Boom Bap',
  });
  let counts = db.toggleDropVote(dropId, 'u2', 'fire');
  assert.equal(counts.fire, 1);
  counts = db.toggleDropVote(dropId, 'u2', 'fire');
  assert.equal(counts.fire, 0);
  counts = db.toggleDropVote(dropId, 'u2', 'respect');
  assert.equal(counts.respect, 1);

  // Battles & voting
  const battleId = db.createBattle({
    guildId,
    channelId: 'ch_battle',
    mc1Id: 'mc1',
    mc2Id: 'mc2',
    topic: '16 بار أولد سكول',
    creatorId: 'mod1',
    endsAt: Date.now() - 1000,
  });
  let votes = db.voteBattle(battleId, 'u3', 'mc1');
  assert.equal(votes.mc1, 1);
  votes = db.voteBattle(battleId, 'u3', 'mc2');
  assert.equal(votes.mc1, 0);
  assert.equal(votes.mc2, 1);
  assert.equal(db.getExpiredBattles().length, 1);
  db.endBattle(battleId);
  assert.equal(db.getExpiredBattles().length, 0);

  // Role panel
  db.setPanelRole(guildId, 'rapper', '999999999999999999');
  const map = db.getPanelRoles(guildId);
  assert.equal(map.rapper, '999999999999999999');

  // UI builders serialize cleanly
  const drop = db.getDrop(dropId);
  const battle = db.getBattle(battleId);
  assert.ok(buildDropMessage(drop, counts).embeds[0].toJSON().title.includes('بغداد بالليل'));
  assert.ok(buildBattleMessage(battle, votes).embeds[0].toJSON().title.includes('انتهى'));
  assert.equal(buildTicketPanel().components.length, 1);
  assert.equal(buildRolesPanel(guildId, map).components.length, 1);
  assert.equal(buildVerifyPanel().components.length, 1);
  assert.equal(buildHelpMessage('rap').components.length, 1);
  assert.equal(buildStudioControls('u1').components.length, 1);
  assert.ok(ALL_PANEL_ROLES.length >= 10);
});

test('automod and utility validators', () => {
  assert.equal(containsDiscordInvite('تعال هنا discord.gg/iraqirap'), true);
  assert.equal(containsDiscordInvite('https://discord.com/invite/abc-123'), true);
  assert.equal(containsDiscordInvite('رابط يوتيوب عادي https://youtube.com'), false);

  resetSpamHistory('g1', 'u1');
  let triggered = false;
  const now = Date.now();
  for (let i = 0; i < 6; i += 1) {
    triggered = checkSpam('g1', 'u1', now + i * 200);
  }
  assert.equal(triggered, true);
  resetSpamHistory('g1', 'u1');

  assert.equal(isValidHttpUrl('https://soundcloud.com/artist/track'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(progressBar(50, 100, 10), '█████░░░░░');
});
