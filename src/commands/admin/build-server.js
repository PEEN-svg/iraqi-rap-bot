const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { baseEmbed, eph } = require('../../utils/embeds');
const { COLORS, SERVER_BLUEPRINT } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('build-server')
    .setDescription('بناء هيكلية رومات ورولات ساحة الراب العراقي تلقائياً وربطها بالبوت')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const roleCount = SERVER_BLUEPRINT.roles.length;
    const catCount = SERVER_BLUEPRINT.categories.length;
    const chCount = SERVER_BLUEPRINT.categories.reduce((acc, c) => acc + c.channels.length, 0);

    const embed = baseEmbed(COLORS.WARNING)
      .setTitle('🏗️ تأكيد بناء سيرفر الراب العراقي')
      .setDescription(
        'هذا الأمر راح ينشئ لك هيكلية جاهزة ومنظمة بدون حذف أي قناة قديمة:\n\n' +
        `• **${roleCount}** رول (إدارة، ستاف، رابر، بروديوسر، بيت ميكر، مكس، كاتب، مصمم، إشعارات...)\n` +
        `• **${catCount}** كاتيجوري\n` +
        `• **${chCount}** قناة كتابية وصوتية\n` +
        '• ربط تلقائي لكل قنوات الترحيب واللوجز والدروبات والباتل والستوديو الصوتي والتكتات\n' +
        '• نشر لوحات التكتات والرولات والتوثيق تلقائياً!\n\n' +
        'هل أنت متأكد وتريد البدء؟'
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`build_server:confirm:${interaction.user.id}`)
        .setLabel('نعم، ابنِ السيرفر')
        .setEmoji('🏗️')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`build_server:cancel:${interaction.user.id}`)
        .setLabel('إلغاء')
        .setEmoji('✖️')
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply(eph({ embeds: [embed], components: [row] }));
  },
};
