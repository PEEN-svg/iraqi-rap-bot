const { Events } = require('discord.js');
const { sendLog } = require('../utils/logger');
const { COLORS } = require('../config/constants');

module.exports = {
  name: Events.MessageDelete,
  async execute(message) {
    if (!message.guild || message.author?.bot) return;
    const content = message.content?.trim() || '[محتوى غير نصي أو غير مخزّن بالكاش]';

    await sendLog(message.guild, {
      title: '🗑️ رسالة محذوفة',
      color: COLORS.CRIMSON,
      fields: [
        { name: 'العضو', value: message.author ? `${message.author} (\`${message.author.id}\`)` : 'غير معروف', inline: true },
        { name: 'القناة', value: `${message.channel}`, inline: true },
        { name: 'المحتوى', value: content.slice(0, 1000) },
      ],
    });
  },
};
