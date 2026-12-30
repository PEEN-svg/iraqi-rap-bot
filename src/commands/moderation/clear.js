const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');
const { sendLog } = require('../../utils/logger');
const { COLORS } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('مسح عدد من الرسائل في القناة الحالية')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption((opt) =>
      opt.setName('amount').setDescription('عدد الرسائل (1 إلى 100)').setRequired(true).setMinValue(1).setMaxValue(100)
    )
    .addUserOption((opt) => opt.setName('user').setDescription('تصفية حسب عضو معين (اختياري)')),

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');
    const filterUser = interaction.options.getUser('user');

    await interaction.deferReply(eph({}));

    let deletedCount = 0;
    if (filterUser) {
      const fetched = await interaction.channel.messages.fetch({ limit: 100 });
      const matching = fetched.filter((m) => m.author.id === filterUser.id).first(amount);
      if (matching.length === 0) {
        return interaction.editReply({ embeds: [errorEmbed('ما لقيت رسائل حديثة لهذا العضو بهالقناة.')] });
      }
      const deleted = await interaction.channel.bulkDelete(matching, true);
      deletedCount = deleted.size;
    } else {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      deletedCount = deleted.size;
    }

    await interaction.editReply({
      embeds: [successEmbed(`تم مسح **${deletedCount}** رسالة بنجاح (الرسائل الأقدم من 14 يوم لا يمكن مسحها جماعياً).`)],
    });

    await sendLog(interaction.guild, {
      title: '🧹 مسح رسائل (Clear)',
      color: COLORS.INFO,
      fields: [
        { name: 'القناة', value: `${interaction.channel}`, inline: true },
        { name: 'المشرف', value: `${interaction.user}`, inline: true },
        { name: 'العدد', value: `${deletedCount}`, inline: true },
      ],
    });
  },
};
