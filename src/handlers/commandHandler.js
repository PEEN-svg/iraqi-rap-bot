const fs = require('node:fs');
const path = require('node:path');

function loadCommands(client) {
  const commandsRoot = path.join(__dirname, '..', 'commands');
  const loaded = [];

  for (const folder of fs.readdirSync(commandsRoot)) {
    const folderPath = path.join(commandsRoot, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    for (const file of fs.readdirSync(folderPath)) {
      if (!file.endsWith('.js')) continue;
      const command = require(path.join(folderPath, file));
      if (!command?.data || !command?.execute) {
        console.warn(`[WARN] Skipping invalid command file: ${folder}/${file}`);
        continue;
      }
      client.commands.set(command.data.name, command);
      loaded.push(command.data.toJSON());
    }
  }

  return loaded;
}

module.exports = { loadCommands };
