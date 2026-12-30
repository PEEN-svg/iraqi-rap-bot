const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { ensureGuildSettings, updateGuildSetting, setPanelRole, getPanelRoles } = require('../../db/database');
const { ALL_PANEL_ROLES, COLORS } = require('../../config/constants');
const { baseEmbed, successEmbed, eph } = require('../../utils/embeds');

const CHANNEL_CHOICES = [
  { name: 'روم الترحيب (Welcome)', value: 'welcome_channel' },
  { name: 'روم المغادرة (Leave)', value: 'leave_channel' },
  { name: 'روم سجل السيرفر (Logs)', value: 'log_channel' },
  { name: 'روم سجل التكتات (Ticket Logs)', value: 'ticket_log_channel' },
  { name: 'روم الدروبات (Drops)', value: 'drops_channel' },
  { name: 'روم ساحة الباتل (Battle)', value: 'battle_channel' },
];

const ROLE_CHOICES = [
  { name: 'رول الإدارة / المودريتور (Staff)', value: 'staff_role' },
  { name: 'الرول التلقائي عند الدخول (Auto Role)', value: 'auto_role' },
  { name: 'رول التوثيق (Verify Role)', value: 'verify_role' },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('إعداد قنوات ورولات وحماية البوت بالسيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((sub) => sub.setName('status').setDescription('عرض حالة الإعدادات الحالية'))
    .addSubcommand((sub) =>
      sub
        .setName('channel')
        .setDescription('تحديد قناة لنظام معين')
        .addStringOption((opt) =>
          opt.setName('type').setDescription('نوع القناة').setRequired(true).addChoices(...CHANNEL_CHOICES)
        )
        .addChannelOption((opt) =>
          opt.setName('channel').setDescription('القناة').setRequired(true).addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('category')
        .setDescription('تحديد كاتيجوري للتكتات أو الستوديوهات الصوتية')
        .addStringOption((opt) =>
          opt
            .setName('type')
            .setDescription('النوع')
            .setRequired(true)
            .addChoices(
              { name: 'كاتيجوري التكتات', value: 'ticket_category' },
              { name: 'كاتيجوري الستوديوهات الصوتية', value: 'voice_category' }
            )
        )
        .addChannelOption((opt) =>
          opt.setName('category').setDescription('الكاتيجوري').setRequired(true).addChannelTypes(ChannelType.GuildCategory)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('voice-generator')
        .setDescription('تحديد الروم الصوتي لإنشاء ستوديو مؤقت (Join to Create)')
        .addChannelOption((opt) =>
          opt.setName('channel').setDescription('القناة الصوتية').setRequired(true).addChannelTypes(ChannelType.GuildVoice)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('role')
        .setDescription('تحديد رول الإدارة أو الدخول التلقائي أو التوثيق')
        .addStringOption((opt) =>
          opt.setName('type').setDescription('نوع الرول').setRequired(true).addChoices(...ROLE_CHOICES)
        )
        .addRoleOption((opt) => opt.setName('role').setDescription('الرول').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('panel-role')
        .setDescription('ربط رول بقائمة اختيار الرولات (/panel roles)')
        .addStringOption((opt) =>
          opt
            .setName('key')
            .setDescription('التخصص أو الإشعار')
            .setRequired(true)
            .addChoices(...ALL_PANEL_ROLES.map((r) => ({ name: r.name, value: r.key })))
        )
        .addRoleOption((opt) => opt.setName('role').setDescription('الرول').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('toggle')
        .setDescription('تفعيل أو إيقاف الحماية التلقائية أو نظام XP')
        .addStringOption((opt) =>
          opt
            .setName('feature')
            .setDescription('الميزة')
            .setRequired(true)
            .addChoices(
              { name: 'منع روابط السيرفرات (Anti-Invite)', value: 'anti_invite' },
              { name: 'منع السبام (Anti-Spam)', value: 'anti_spam' },
              { name: 'نظام اللفل والخبرة (XP)', value: 'xp_enabled' }
            )
        )
        .addBooleanOption((opt) => opt.setName('enabled').setDescription('تفعيل؟').setRequired(true))
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const sub = interaction.options.getSubcommand();

    if (sub === 'status') {
      const s = ensureGuildSettings(guildId);
      const panelRoles = getPanelRoles(guildId);
      const fmtCh = (id) => (id ? `<#${id}>` : '`غير محدد`');
      const fmtRole = (id) => (id ? `<@&${id}>` : '`غير محدد`');
      const fmtBool = (val) => (val ? '✅ مفعّل' : '❌ معطّل');

      const embed = baseEmbed(COLORS.PRIMARY)
        .setTitle('⚙️ إعدادات السيرفر الحالية')
        .addFields(
          { name: '👋 الترحيب', value: fmtCh(s.welcome_channel), inline: true },
          { name: '🚪 المغادرة', value: fmtCh(s.leave_channel), inline: true },
          { name: '📋 اللوجز', value: fmtCh(s.log_channel), inline: true },
          { name: '🗂️ سجل التكتات', value: fmtCh(s.ticket_log_channel), inline: true },
          { name: '🔥 الدروبات', value: fmtCh(s.drops_channel), inline: true },
          { name: '⚔️ الباتل', value: fmtCh(s.battle_channel), inline: true },
          { name: '🎫 كاتيجوري التكتات', value: fmtCh(s.ticket_category), inline: true },
          { name: '🎙️ كاتيجوري الستوديو', value: fmtCh(s.voice_category), inline: true },
          { name: '➕ مولّد الستوديو', value: fmtCh(s.voice_generator_channel), inline: true },
          { name: '🛡️ رول الستاف', value: fmtRole(s.staff_role), inline: true },
          { name: '📥 أوتو رول', value: fmtRole(s.auto_role), inline: true },
          { name: '✅ رول التوثيق', value: fmtRole(s.verify_role), inline: true },
          { name: '🚫 منع الروابط', value: fmtBool(s.anti_invite), inline: true },
          { name: '🛑 منع السبام', value: fmtBool(s.anti_spam), inline: true },
          { name: '📈 نظام XP', value: fmtBool(s.xp_enabled), inline: true },
          { name: '🎭 رولات اللوحة المربوطة', value: `**${Object.keys(panelRoles).length}** / ${ALL_PANEL_ROLES.length}`, inline: true }
        );

      return interaction.reply(eph({ embeds: [embed] }));
    }

    if (sub === 'channel') {
      const type = interaction.options.getString('type');
      const channel = interaction.options.getChannel('channel');
      updateGuildSetting(guildId, type, channel.id);
      return interaction.reply(eph({ embeds: [successEmbed(`تم تعيين ${channel} بنجاح لإعداد \`${type}\`.`)] }));
    }

    if (sub === 'category') {
      const type = interaction.options.getString('type');
      const category = interaction.options.getChannel('category');
      updateGuildSetting(guildId, type, category.id);
      return interaction.reply(eph({ embeds: [successEmbed(`تم تعيين كاتيجوري **${category.name}** بنجاح.`)] }));
    }

    if (sub === 'voice-generator') {
      const channel = interaction.options.getChannel('channel');
      updateGuildSetting(guildId, 'voice_generator_channel', channel.id);
      if (channel.parentId) {
        updateGuildSetting(guildId, 'voice_category', channel.parentId);
      }
      return interaction.reply(eph({ embeds: [successEmbed(`تم تعيين ${channel} كمولّد للستوديوهات الصوتية المؤقتة.`)] }));
    }

    if (sub === 'role') {
      const type = interaction.options.getString('type');
      const role = interaction.options.getRole('role');
      updateGuildSetting(guildId, type, role.id);
      return interaction.reply(eph({ embeds: [successEmbed(`تم تعيين رول ${role} لإعداد \`${type}\`.`)] }));
    }

    if (sub === 'panel-role') {
      const key = interaction.options.getString('key');
      const role = interaction.options.getRole('role');
      setPanelRole(guildId, key, role.id);
      return interaction.reply(eph({ embeds: [successEmbed(`تم ربط ${role} بلوحة الرولات تحت المفتاح \`${key}\`.`)] }));
    }

    if (sub === 'toggle') {
      const feature = interaction.options.getString('feature');
      const enabled = interaction.options.getBoolean('enabled');
      updateGuildSetting(guildId, feature, enabled ? 1 : 0);
      return interaction.reply(
        eph({ embeds: [successEmbed(`تم ${enabled ? 'تفعيل ✅' : 'إيقاف ❌'} الميزة \`${feature}\`.`)] })
      );
    }
  },
};
