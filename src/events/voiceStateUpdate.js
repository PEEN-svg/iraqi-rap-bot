const { Events, ChannelType, PermissionFlagsBits } = require('discord.js');
const { ensureGuildSettings, registerTempVoice, getTempVoice, deleteTempVoice } = require('../db/database');
const { buildStudioControls } = require('../utils/ui');

module.exports = {
  name: Events.VoiceStateUpdate,
  async execute(oldState, newState) {
    const guild = newState.guild || oldState.guild;
    const settings = ensureGuildSettings(guild.id);

    // 1. Delete old temp voice channel if now empty
    if (oldState.channelId && oldState.channelId !== newState.channelId) {
      const tempOld = getTempVoice(oldState.channelId);
      if (tempOld) {
        const ch = guild.channels.cache.get(oldState.channelId);
        if (ch && ch.members.size === 0) {
          deleteTempVoice(oldState.channelId);
          await ch.delete('Empty temp studio').catch(() => {});
        } else if (!ch) {
          deleteTempVoice(oldState.channelId);
        }
      }
    }

    // 2. Create personal temp studio when joining the generator channel
    if (settings.voice_generator_channel && newState.channelId === settings.voice_generator_channel && newState.member) {
      const parentId =
        (settings.voice_category && guild.channels.cache.has(settings.voice_category) ? settings.voice_category : null) ||
        newState.channel?.parentId ||
        undefined;

      const studioName = `🎙️・ستوديو-${newState.member.displayName}`.slice(0, 90);
      const studioChannel = await guild.channels
        .create({
          name: studioName,
          type: ChannelType.GuildVoice,
          parent: parentId,
          permissionOverwrites: [
            {
              id: newState.member.id,
              allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers, PermissionFlagsBits.MuteMembers],
            },
          ],
          reason: `Temp studio for ${newState.member.user.tag}`,
        })
        .catch(() => null);

      if (!studioChannel) return;

      registerTempVoice(studioChannel.id, guild.id, newState.member.id);
      await newState.member.voice.setChannel(studioChannel).catch(() => {});

      // Post control panel inside the voice channel's built-in text chat
      await studioChannel.send(buildStudioControls(newState.member.id)).catch(() => {});
    }
  },
};
