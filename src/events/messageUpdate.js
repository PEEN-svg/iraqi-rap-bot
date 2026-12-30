const { Events } = require('discord.js');
const { sendLog } = require('../utils/logger');
const { COLORS } = require('../config/constants');

module.exports = {
  name: Events.MessageUpdate,
  async execute(oldMessage, newMessage) {
    if (!newMessage.guild || newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    await sendLog(newMessage.guild, {
      title: '✏️ رسالة معدّلة',
      color: COLORS.WARNING,
      fields: [
        { name: 'العضو', value: `${newMessage.author} (\`${newMessage.author.id}\`)`, inline: true },
        { name: 'القناة', value: `${newMessage.channel}`, inline: true },
        { name: 'قبل التعديل', value: (oldMessage.content || '—').slice(0, 1000) },
        { name: 'بعد التعديل', value: (newMessage.content || '—').slice(0, 1000) },
      ],
    });
  },
};
