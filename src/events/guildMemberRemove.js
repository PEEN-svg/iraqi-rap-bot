const { Events } = require('discord.js');
const { ensureGuildSettings } = require('../db/database');
const { baseEmbed } = require('../utils/embeds');
const { sendLog } = require('../utils/logger');
const { COLORS } = require('../config/constants');

module.exports = {
  name: Events.GuildMemberRemove,
  async execute(member) {
    const settings = ensureGuildSettings(member.guild.id);

    if (settings.leave_channel) {
      const channel = member.guild.channels.cache.get(settings.leave_channel);
      if (channel && channel.isTextBased()) {
        const embed = baseEmbed(COLORS.DARK)
          .setTitle('👋 غادر عضو من الساحة')
          .setDescription(`**${member.user.tag}** طلع من السيرفر.\nالعدد المتبقي: **${member.guild.memberCount}**`)
          .setThumbnail(member.user.displayAvatarURL({ size: 128 }));
        await channel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    await sendLog(member.guild, {
      title: '📤 مغادرة عضو',
      color: COLORS.DARK,
      thumbnail: member.user.displayAvatarURL({ size: 128 }),
      fields: [
        { name: 'العضو', value: `${member.user.tag} (\`${member.id}\`)`, inline: true },
        { name: 'عدد الأعضاء الآن', value: `**${member.guild.memberCount}**`, inline: true },
      ],
    });
  },
};
