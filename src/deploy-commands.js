require('dotenv').config();
const { REST, Routes, Collection } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
  console.error('[ERROR] DISCORD_TOKEN and CLIENT_ID are required in .env to deploy slash commands.');
  process.exit(1);
}

const dummyClient = { commands: new Collection() };
const commands = loadCommands(dummyClient);

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  try {
    console.log(`[DEPLOY] Registering ${commands.length} slash commands...`);
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log(`[DEPLOY] ✅ Registered commands immediately to guild ${guildId}.`);
    } else {
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log('[DEPLOY] ✅ Registered global slash commands (may take a few minutes to appear).');
    }
  } catch (err) {
    console.error('[DEPLOY ERROR]', err);
    process.exit(1);
  }
})();
