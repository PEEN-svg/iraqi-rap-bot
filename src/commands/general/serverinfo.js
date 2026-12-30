const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { baseEmbed } = require('../../utils/embeds');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('عرض معلومات وإحصائيات السيرفر'),
  async execute(interaction) {
    const { guild } = interaction;
    const owner = await guild.fetchOwner().catch(() => null);
    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`📊 معلومات سيرفر: ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }) || null)
      .addFields(
        { name: '👑 المالك', value: owner ? `${owner.user}` : 'غير معروف', inline: true },
        { name: '👥 الأعضاء', value: `**${guild.memberCount}**`, inline: true },
        { name: '🎭 الرولات', value: `**${guild.roles.cache.size}**`, inline: true },
        { name: '💬 قنوات كتابية', value: `**${textChannels}**`, inline: true },
        { name: '🔊 قنوات صوتية', value: `**${voiceChannels}**`, inline: true },
        { name: '🚀 البوستات', value: `**${guild.premiumSubscriptionCount || 0}** (مستوى ${guild.premiumTier})`, inline: true },
        { name: '📅 تاريخ الإنشاء', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '🆔 المعرّف', value: `\`${guild.id}\``, inline: true }
      );

    await interaction.reply({ embeds: [embed] });
  },
};
