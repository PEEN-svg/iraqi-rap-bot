async function getOwnerId(client, guild = null) {
  if (process.env.OWNER_ID && /^\d{17,20}$/.test(process.env.OWNER_ID.trim())) {
    return process.env.OWNER_ID.trim();
  }

  try {
    if (client.application) {
      await client.application.fetch();
      const appOwner = client.application.owner;
      if (appOwner) {
        // Single user owns the Discord application
        if (appOwner.username) return appOwner.id;
        // Team owns the Discord application -> pick team owner
        if (appOwner.ownerId) return appOwner.ownerId;
      }
    }
  } catch {
    // Fallback below if application fetch fails
  }

  return guild?.ownerId || null;
}

async function resolveOwnerUser(client, guild = null) {
  const ownerId = await getOwnerId(client, guild);
  if (!ownerId) return null;

  try {
    return await client.users.fetch(ownerId, { force: true });
  } catch {
    return null;
  }
}

module.exports = {
  getOwnerId,
  resolveOwnerUser,
};
