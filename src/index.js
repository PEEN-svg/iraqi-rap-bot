require('dotenv').config();
const { Client, Collection, GatewayIntentBits, Partials, REST, Routes, Events } = require('discord.js');
const { initDatabase } = require('./db/database');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');

const token = process.env.DISCORD_TOKEN || process.env.TOKEN;
if (!token) {
  console.error('[ERROR] DISCORD_TOKEN (or TOKEN) is missing! Add it to .env or Wispbyte Environment Variables.');
  process.exit(1);
}

initDatabase();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Collection();

const commands = loadCommands(client);
const eventsCount = loadEvents(client);
console.log(`[BOOT] Loaded ${commands.length} slash commands and ${eventsCount} events.`);

// Auto-deploy slash commands on startup (ideal for Wispbyte/Pterodactyl).
// Set AUTO_DEPLOY=false in .env if you prefer running "npm run deploy" manually.
if (process.env.AUTO_DEPLOY !== 'false') {
  client.once(Events.ClientReady, async (readyClient) => {
    try {
      const clientId = process.env.CLIENT_ID || readyClient.application?.id || readyClient.user.id;
      const guildId = process.env.GUILD_ID;
      const rest = new REST({ version: '10' }).setToken(token);

      if (guildId) {
        await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
        console.log(`[AUTO-DEPLOY] ✅ Registered ${commands.length} commands to guild ${guildId}.`);
      } else {
        await rest.put(Routes.applicationCommands(clientId), { body: commands });
        console.log(`[AUTO-DEPLOY] ✅ Registered ${commands.length} global slash commands.`);
      }
    } catch (err) {
      console.error('[AUTO-DEPLOY ERROR]', err.message);
    }
  });
}

process.on('unhandledRejection', (err) => {
  console.error('[UNHANDLED REJECTION]', err);
});
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
});

client.login(token);
