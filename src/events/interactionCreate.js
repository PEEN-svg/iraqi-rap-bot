const { Events } = require('discord.js');
const { handleComponentInteraction } = require('../handlers/interactionHandler');
const { errorEmbed, eph } = require('../utils/embeds');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.guild) {
      if (interaction.isRepliable()) {
        await interaction.reply(eph({ embeds: [errorEmbed('هذا البوت يعمل داخل السيرفرات فقط.')] })).catch(() => {});
      }
      return;
    }

    try {
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }

      if (interaction.isButton() || interaction.isStringSelectMenu()) {
        await handleComponentInteraction(interaction, client);
      }
    } catch (err) {
      console.error(`[INTERACTION ERROR] (${interaction.commandName || interaction.customId}):`, err);
      const payload = eph({ embeds: [errorEmbed('صار خطأ غير متوقع أثناء تنفيذ الأمر. تأكد من صلاحيات البوت وجرّب مرة ثانية.')] });
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  },
};
