const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { getPanelRoles } = require('../../db/database');
const { buildTicketPanel, buildRolesPanel, buildVerifyPanel } = require('../../utils/ui');
const { successEmbed, errorEmbed, eph } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('panel')
    .setDescription('نشر اللوحات التفاعلية (تكتات، رولات، توثيق)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption((opt) =>
      opt
        .setName('type')
        .setDescription('نوع اللوحة')
        .setRequired(true)
        .addChoices(
          { name: '🎫 لوحة التذاكر (Tickets)', value: 'tickets' },
          { name: '🎭 لوحة اختيار الرولات (Roles)', value: 'roles' },
          { name: '✅ لوحة القوانين والتوثيق (Verify)', value: 'verify' }
        )
    )
    .addChannelOption((opt) =>
      opt
        .setName('channel')
        .setDescription('القناة اللي تنشر بيها اللوحة (افتراضياً القناة الحالية)')
        .addChannelTypes(ChannelType.GuildText)
    ),

  async execute(interaction) {
    const type = interaction.options.getString('type');
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    let payload;
    if (type === 'tickets') {
      payload = buildTicketPanel();
    } else if (type === 'roles') {
      const panelRoles = getPanelRoles(interaction.guild.id);
      if (Object.keys(panelRoles).length === 0) {
        return interaction.reply(
          eph({
            embeds: [errorEmbed('ماكو رولات مربوطة للوحة بعد! شغّل `/build-server` أو اربطها بأمر `/setup panel-role`.')],
          })
        );
      }
      payload = buildRolesPanel(interaction.guild.id, panelRoles);
    } else {
      payload = buildVerifyPanel();
    }

    await channel.send(payload);
    await interaction.reply(eph({ embeds: [successEmbed(`تم نشر اللوحة في ${channel} بنجاح.`)] }));
  },
};
