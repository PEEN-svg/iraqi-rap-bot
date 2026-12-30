const fs = require('node:fs');
const path = require('node:path');

function loadEvents(client) {
  const eventsDir = path.join(__dirname, '..', 'events');
  let count = 0;

  for (const file of fs.readdirSync(eventsDir)) {
    if (!file.endsWith('.js')) continue;
    const event = require(path.join(eventsDir, file));
    if (!event?.name || !event?.execute) continue;

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    count += 1;
  }

  return count;
}

module.exports = { loadEvents };
