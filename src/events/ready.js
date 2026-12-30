const { Events, ActivityType } = require('discord.js');
const { getExpiredBattles, endBattle, getBattleVotes, addVoiceMinutes } = require('../db/database');
const { buildBattleMessage } = require('../utils/ui');
const { resolveOwnerUser } = require('../utils/owner');

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(readyClient) {
    console.log(`[READY] Logged in as ${readyClient.user.tag} across ${readyClient.guilds.cache.size} server(s).`);

    const owner = await resolveOwnerUser(readyClient).catch(() => null);
    if (owner) {
      readyClient.ownerUser = owner;
      if (!process.env.OWNER_ID) process.env.OWNER_ID = owner.id;
      console.log(`[OWNER] Linked profile: ${owner.username} (${owner.id})`);
    }

    const statusText = owner ? `ساحة الراب | ${owner.username} • /help` : 'ساحة الراب العراقي | /help';
    readyClient.user.setPresence({
      activities: [{ name: statusText.slice(0, 128), type: ActivityType.Listening }],
      status: 'online',
    });

    // Check expired rap battles every 30 seconds
    setInterval(async () => {
      try {
        const expired = getExpiredBattles();
        for (const battle of expired) {
          endBattle(battle.id);
          const guild = readyClient.guilds.cache.get(battle.guild_id);
          if (!guild) continue;
          const channel = guild.channels.cache.get(battle.channel_id);
          if (!channel || !battle.message_id) continue;
          const msg = await channel.messages.fetch(battle.message_id).catch(() => null);
          if (msg) {
            const votes = getBattleVotes(battle.id);
            await msg.edit(buildBattleMessage({ ...battle, status: 'ended' }, votes)).catch(() => {});
          }
        }
      } catch (err) {
        console.error('[BATTLE TIMER ERROR]', err.message);
      }
    }, 30_000).unref();

    // Award voice XP every 5 minutes to active non-AFK non-deafened members
    setInterval(() => {
      try {
        for (const guild of readyClient.guilds.cache.values()) {
          for (const state of guild.voiceStates.cache.values()) {
            const member = state.member;
            if (!member || member.user.bot) continue;
            if (!state.channelId) continue;
            if (state.channelId === guild.afkChannelId) continue;
            if (state.selfDeaf || state.serverDeaf) continue;
            addVoiceMinutes(guild.id, member.id, 5);
          }
        }
      } catch (err) {
        console.error('[VOICE XP ERROR]', err.message);
      }
    }, 5 * 60_000).unref();
  },
};
