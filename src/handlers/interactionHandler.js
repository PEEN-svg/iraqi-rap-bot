const {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const {
  ensureGuildSettings,
  updateGuildSetting,
  setPanelRole,
  getPanelRoles,
  incrementTicketCounter,
  createTicket,
  getTicketByChannel,
  getOpenTicketForUser,
  claimTicket,
  closeTicket,
  getDrop,
  toggleDropVote,
  getBattle,
  voteBattle,
  getBattleVotes,
  endBattle,
  getTempVoice,
} = require('../db/database');
const {
  TICKET_TYPES,
  ALL_PANEL_ROLES,
  SERVER_BLUEPRINT,
  COLORS,
} = require('../config/constants');
const { baseEmbed, successEmbed, errorEmbed, eph } = require('../utils/embeds');
const {
  buildDropMessage,
  buildBattleMessage,
  buildHelpMessage,
  buildTicketPanel,
  buildRolesPanel,
  buildVerifyPanel,
} = require('../utils/ui');
const { isStaff, isAdmin } = require('../utils/permissions');
const { sendLog } = require('../utils/logger');

async function handleComponentInteraction(interaction) {
  const customId = interaction.customId;

  // ---- Help menu ----
  if (interaction.isStringSelectMenu() && customId === 'help_menu') {
    const category = interaction.values[0];
    return interaction.update(buildHelpMessage(category));
  }

  // ---- Verification button ----
  if (interaction.isButton() && customId === 'verify_member') {
    const settings = ensureGuildSettings(interaction.guild.id);
    const roleId = settings.verify_role || settings.auto_role;
    if (!roleId) {
      return interaction.reply(eph({ embeds: [errorEmbed('الإدارة ما حددت رول التوثيق بعد (`/setup role`).')] }));
    }
    const role = interaction.guild.roles.cache.get(roleId);
    if (!role) {
      return interaction.reply(eph({ embeds: [errorEmbed('رول التوثيق محذوف أو غير موجود بالسيرفر.')] }));
    }
    if (interaction.member.roles.cache.has(role.id)) {
      return interaction.reply(eph({ embeds: [successEmbed('حسابك موثّق مسبقاً! هلا بيك بالساحة.')] }));
    }
    await interaction.member.roles.add(role, 'Self-verified via button');
    return interaction.reply(eph({ embeds: [successEmbed(`تم توثيقك بنجاح وإعطائك رول ${role}! نوّرت الساحة 🔥`)] }));
  }

  // ---- Self-assign Role Selector ----
  if (interaction.isStringSelectMenu() && customId === 'role_select') {
    const panelRoleMap = getPanelRoles(interaction.guild.id);
    const selectedKeys = new Set(interaction.values);
    const added = [];
    const removed = [];

    for (const def of ALL_PANEL_ROLES) {
      const roleId = panelRoleMap[def.key];
      if (!roleId) continue;
      const role = interaction.guild.roles.cache.get(roleId);
      if (!role) continue;

      const hasRole = interaction.member.roles.cache.has(role.id);
      if (selectedKeys.has(def.key) && !hasRole) {
        await interaction.member.roles.add(role, 'Role panel selection').catch(() => {});
        added.push(role.name);
      } else if (!selectedKeys.has(def.key) && hasRole) {
        await interaction.member.roles.remove(role, 'Role panel deselection').catch(() => {});
        removed.push(role.name);
      }
    }

    const lines = [];
    if (added.length > 0) lines.push(`✅ **تمت إضافة:** ${added.join(' ، ')}`);
    if (removed.length > 0) lines.push(`➖ **تمت إزالة:** ${removed.join(' ، ')}`);
    if (lines.length === 0) lines.push('ما صار أي تغيير على رولاتك.');

    return interaction.reply(eph({ embeds: [baseEmbed(COLORS.PURPLE).setTitle('🎭 تحديث الرولات').setDescription(lines.join('\n'))] }));
  }

  // ---- Open Ticket ----
  if (interaction.isStringSelectMenu() && customId === 'ticket_open') {
    const typeId = interaction.values[0];
    const ticketDef = TICKET_TYPES.find((t) => t.id === typeId);
    if (!ticketDef) {
      return interaction.reply(eph({ embeds: [errorEmbed('نوع التذكرة غير معروف.')] }));
    }

    const existing = getOpenTicketForUser(interaction.guild.id, interaction.user.id, typeId);
    if (existing) {
      const ch = interaction.guild.channels.cache.get(existing.channel_id);
      if (ch) {
        return interaction.reply(eph({ embeds: [errorEmbed(`عندك تذكرة مفتوحة بالفعل من هذا النوع: ${ch}`)] }));
      }
      closeTicket(existing.channel_id);
    }

    await interaction.deferReply(eph({}));
    const settings = ensureGuildSettings(interaction.guild.id);
    const num = incrementTicketCounter(interaction.guild.id);
    const channelName = `${ticketDef.prefix}-${String(num).padStart(3, '0')}`;

    const overwrites = [
      { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      {
        id: interaction.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles, PermissionFlagsBits.ReadMessageHistory],
      },
      {
        id: interaction.client.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ReadMessageHistory],
      },
    ];

    if (settings.staff_role && interaction.guild.roles.cache.has(settings.staff_role)) {
      overwrites.push({
        id: settings.staff_role,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
      });
    }

    const ticketChannel = await interaction.guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      parent: settings.ticket_category && interaction.guild.channels.cache.has(settings.ticket_category) ? settings.ticket_category : undefined,
      permissionOverwrites: overwrites,
      topic: `Ticket #${num} | Owner: ${interaction.user.id} | Type: ${ticketDef.id}`,
    });

    createTicket({
      channelId: ticketChannel.id,
      guildId: interaction.guild.id,
      ownerId: interaction.user.id,
      type: ticketDef.id,
      ticketNumber: num,
    });

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(`${ticketDef.emoji} تذكرة #${num} — ${ticketDef.label}`)
      .setDescription(
        `هلا بيك ${interaction.user}!\n` +
        `اكتب تفاصيل طلبك كاملة وراح يرد عليك فريق الإدارة بأقرب وقت.\n\n` +
        `• **نوع التذكرة:** ${ticketDef.label}\n` +
        `• **الحالة:** مفتوحة 🟢`
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_claim').setLabel('استلام (للمشرفين)').setEmoji('✋').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_close').setLabel('إغلاق التذكرة').setEmoji('🔒').setStyle(ButtonStyle.Danger)
    );

    const staffPing = settings.staff_role && interaction.guild.roles.cache.has(settings.staff_role) ? `<@&${settings.staff_role}>` : '';
    await ticketChannel.send({
      content: `${interaction.user} ${staffPing}`.trim(),
      embeds: [embed],
      components: [row],
    });

    await sendLog(interaction.guild, {
      title: `🎫 فتح تذكرة #${num}`,
      color: COLORS.SUCCESS,
      channelKey: 'ticket_log_channel',
      fields: [
        { name: 'صاحب التذكرة', value: `${interaction.user}`, inline: true },
        { name: 'النوع', value: ticketDef.label, inline: true },
        { name: 'القناة', value: `${ticketChannel}`, inline: true },
      ],
    });

    return interaction.editReply({ embeds: [successEmbed(`تم فتح تذكرتك بنجاح: ${ticketChannel}`)] });
  }

  // ---- Claim Ticket ----
  if (interaction.isButton() && customId === 'ticket_claim') {
    if (!isStaff(interaction.member)) {
      return interaction.reply(eph({ embeds: [errorEmbed('هذا الزر مخصص للإدارة فقط.')] }));
    }
    const ticket = getTicketByChannel(interaction.channel.id);
    if (!ticket) return interaction.reply(eph({ embeds: [errorEmbed('هذه القناة غير مسجلة كتذكرة.')] }));
    if (ticket.claimed_by) {
      return interaction.reply(eph({ embeds: [errorEmbed(`هذه التذكرة مستلمة مسبقاً من قبل <@${ticket.claimed_by}>.`)] }));
    }

    claimTicket(interaction.channel.id, interaction.user.id);
    return interaction.reply({ embeds: [successEmbed(`تم استلام التذكرة بواسطة ${interaction.user}.`, '✋ تم الاستلام')] });
  }

  // ---- Close Ticket + Transcript ----
  if (interaction.isButton() && customId === 'ticket_close') {
    const ticket = getTicketByChannel(interaction.channel.id);
    if (!ticket) return interaction.reply(eph({ embeds: [errorEmbed('هذه القناة غير مسجلة كتذكرة.')] }));

    if (ticket.owner_id !== interaction.user.id && !isStaff(interaction.member)) {
      return interaction.reply(eph({ embeds: [errorEmbed('بس صاحب التذكرة أو الإدارة يقدر يغلقها.')] }));
    }

    await interaction.reply({ embeds: [baseEmbed(COLORS.CRIMSON).setDescription('🔒 جاري حفظ نسخة من المحادثة وإغلاق التذكرة خلال 5 ثوانٍ...')] });

    const messages = await interaction.channel.messages.fetch({ limit: 100 }).catch(() => null);
    const lines = [];
    if (messages) {
      const sorted = [...messages.values()].reverse();
      for (const m of sorted) {
        const ts = new Date(m.createdTimestamp).toISOString();
        const text = m.content || (m.embeds.length ? '[Embed]' : '[Attachment]');
        lines.push(`[${ts}] ${m.author.tag}: ${text}`);
      }
    }

    const transcriptText = lines.join('\n') || 'لا توجد رسائل مسجلة.';
    const file = new AttachmentBuilder(Buffer.from(transcriptText, 'utf8'), {
      name: `ticket-${ticket.ticket_number}-transcript.txt`,
    });

    closeTicket(interaction.channel.id);
    await sendLog(interaction.guild, {
      title: `🔒 إغلاق تذكرة #${ticket.ticket_number}`,
      color: COLORS.CRIMSON,
      channelKey: 'ticket_log_channel',
      fields: [
        { name: 'صاحب التذكرة', value: `<@${ticket.owner_id}>`, inline: true },
        { name: 'أغلقها', value: `${interaction.user}`, inline: true },
        { name: 'المستلم', value: ticket.claimed_by ? `<@${ticket.claimed_by}>` : 'غير مستلمة', inline: true },
      ],
      files: [file],
    });

    setTimeout(() => {
      interaction.channel.delete('Ticket closed').catch(() => {});
    }, 5000);
    return;
  }

  // ---- Drop Voting ----
  if (interaction.isButton() && customId.startsWith('drop_vote:')) {
    const [, voteType, dropIdRaw] = customId.split(':');
    const dropId = Number(dropIdRaw);
    const drop = getDrop(dropId);
    if (!drop) {
      return interaction.reply(eph({ embeds: [errorEmbed('هذا الدروب لم يعد موجوداً بقاعدة البيانات.')] }));
    }
    const counts = toggleDropVote(dropId, interaction.user.id, voteType);
    const existingCover = interaction.message.embeds[0]?.image?.url || null;
    return interaction.update(buildDropMessage(drop, counts, existingCover));
  }

  // ---- Battle Voting ----
  if (interaction.isButton() && customId.startsWith('battle_vote:')) {
    const [, choice, battleIdRaw] = customId.split(':');
    const battleId = Number(battleIdRaw);
    const battle = getBattle(battleId);
    if (!battle) {
      return interaction.reply(eph({ embeds: [errorEmbed('هذا الباتل غير موجود.')] }));
    }
    if (battle.status === 'ended' || Date.now() >= battle.ends_at) {
      endBattle(battleId);
      return interaction.reply(eph({ embeds: [errorEmbed('انتهى وقت التصويت لهذا الباتل.')] }));
    }
    if (interaction.user.id === battle.mc1_id || interaction.user.id === battle.mc2_id) {
      return interaction.reply(eph({ embeds: [errorEmbed('ما يصير تصوّت بباتل إنت مشارك بيه! 😅')] }));
    }

    const votes = voteBattle(battleId, interaction.user.id, choice);
    return interaction.update(buildBattleMessage(battle, votes));
  }

  // ---- Battle End Button ----
  if (interaction.isButton() && customId.startsWith('battle_end:')) {
    const battleId = Number(customId.split(':')[1]);
    const battle = getBattle(battleId);
    if (!battle) return interaction.reply(eph({ embeds: [errorEmbed('هذا الباتل غير موجود.')] }));
    if (battle.status === 'ended') {
      return interaction.reply(eph({ embeds: [errorEmbed('هذا الباتل منتهي مسبقاً.')] }));
    }
    if (battle.creator_id !== interaction.user.id && !isStaff(interaction.member)) {
      return interaction.reply(eph({ embeds: [errorEmbed('بس منشئ الباتل أو الإدارة يقدر ينهيه.')] }));
    }

    endBattle(battleId);
    const updated = getBattle(battleId);
    const votes = getBattleVotes(battleId);
    return interaction.update(buildBattleMessage(updated, votes));
  }

  // ---- Temp Studio Controls ----
  if (interaction.isButton() && customId.startsWith('studio:')) {
    const [, action, ownerId] = customId.split(':');
    const voiceChannel = interaction.channel;
    const temp = getTempVoice(voiceChannel.id);
    const allowed = interaction.user.id === ownerId || interaction.user.id === temp?.owner_id || isAdmin(interaction.member);
    if (!allowed) {
      return interaction.reply(eph({ embeds: [errorEmbed('بس صاحب الستوديو أو الإدارة يقدر يتحكم بهذه الأزرار.')] }));
    }

    if (action === 'lock') {
      await voiceChannel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: false });
      return interaction.reply(eph({ embeds: [successEmbed('تم قفل الستوديو 🔒.')] }));
    }
    if (action === 'unlock') {
      await voiceChannel.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: null });
      return interaction.reply(eph({ embeds: [successEmbed('تم فتح الستوديو 🔓.')] }));
    }
    if (action === 'limit5') {
      await voiceChannel.setUserLimit(5);
      return interaction.reply(eph({ embeds: [successEmbed('تم تحديد الحد الأقصى بـ **5** أشخاص.')] }));
    }
    if (action === 'limit0') {
      await voiceChannel.setUserLimit(0);
      return interaction.reply(eph({ embeds: [successEmbed('تم إلغاء حد الأعضاء بالستوديو.')] }));
    }
  }

  // ---- Auto Server Builder ----
  if (interaction.isButton() && customId.startsWith('build_server:')) {
    const [, action, requesterId] = customId.split(':');
    if (interaction.user.id !== requesterId && !isAdmin(interaction.member)) {
      return interaction.reply(eph({ embeds: [errorEmbed('هذا الزر مخصص للإدمن اللي بدأ الأمر فقط.')] }));
    }
    if (action === 'cancel') {
      return interaction.update({ embeds: [baseEmbed(COLORS.DARK).setDescription('تم إلغاء بناء السيرفر.')], components: [] });
    }

    await interaction.update({
      embeds: [baseEmbed(COLORS.INFO).setDescription('⏳ جاري بناء رولات ورومات ساحة الراب العراقي... لا تغلق النافذة.')],
      components: [],
    });

    const guild = interaction.guild;
    const roleMap = {};
    const channelMap = {};

    // 1. Create or reuse roles
    for (const rDef of SERVER_BLUEPRINT.roles) {
      let role = guild.roles.cache.find((r) => r.name === rDef.name);
      if (!role) {
        role = await guild.roles.create({
          name: rDef.name,
          color: rDef.color,
          hoist: Boolean(rDef.hoist),
          reason: 'Iraqi Rap Server Blueprint',
        });
      }
      roleMap[rDef.key] = role;
    }

    // Bind staff/auto/verify/panel roles
    if (roleMap.staff) updateGuildSetting(guild.id, 'staff_role', roleMap.staff.id);
    if (roleMap.member) {
      updateGuildSetting(guild.id, 'auto_role', roleMap.member.id);
      updateGuildSetting(guild.id, 'verify_role', roleMap.member.id);
    }
    for (const pDef of ALL_PANEL_ROLES) {
      if (roleMap[pDef.key]) {
        setPanelRole(guild.id, pDef.key, roleMap[pDef.key].id);
      }
    }

    // 2. Create or reuse categories and channels
    for (const catDef of SERVER_BLUEPRINT.categories) {
      let category = guild.channels.cache.find((c) => c.type === ChannelType.GuildCategory && c.name === catDef.name);
      if (!category) {
        const catOverwrites = [];
        if (catDef.staffOnly) {
          catOverwrites.push({ id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] });
          catOverwrites.push({
            id: guild.client.user.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
          });
          if (roleMap.staff) catOverwrites.push({ id: roleMap.staff.id, allow: [PermissionFlagsBits.ViewChannel] });
          if (roleMap.admin) catOverwrites.push({ id: roleMap.admin.id, allow: [PermissionFlagsBits.ViewChannel] });
        }
        category = await guild.channels.create({
          name: catDef.name,
          type: ChannelType.GuildCategory,
          permissionOverwrites: catOverwrites,
          reason: 'Iraqi Rap Server Blueprint',
        });
      }

      if (catDef.key) {
        updateGuildSetting(guild.id, catDef.key, category.id);
      }

      for (const chDef of catDef.channels) {
        const discordType = chDef.type === 'voice' ? ChannelType.GuildVoice : ChannelType.GuildText;
        let ch = guild.channels.cache.find(
          (c) => c.parentId === category.id && c.name === chDef.name && c.type === discordType
        );
        if (!ch) {
          const overwrites = [];
          if (catDef.staffOnly) {
            overwrites.push({ id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] });
            overwrites.push({
              id: guild.client.user.id,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
            });
            if (roleMap.staff) overwrites.push({ id: roleMap.staff.id, allow: [PermissionFlagsBits.ViewChannel] });
            if (roleMap.admin) overwrites.push({ id: roleMap.admin.id, allow: [PermissionFlagsBits.ViewChannel] });
          } else if (chDef.readonly) {
            overwrites.push({ id: guild.roles.everyone.id, deny: [PermissionFlagsBits.SendMessages] });
            overwrites.push({
              id: guild.client.user.id,
              allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
            });
            if (roleMap.staff) overwrites.push({ id: roleMap.staff.id, allow: [PermissionFlagsBits.SendMessages] });
            if (roleMap.admin) overwrites.push({ id: roleMap.admin.id, allow: [PermissionFlagsBits.SendMessages] });
          }

          ch = await guild.channels.create({
            name: chDef.name,
            type: discordType,
            parent: category.id,
            permissionOverwrites: overwrites,
            reason: 'Iraqi Rap Server Blueprint',
          });
        }

        channelMap[chDef.key] = ch;
        const settingsKeys = [
          'welcome_channel',
          'log_channel',
          'ticket_log_channel',
          'drops_channel',
          'battle_channel',
          'voice_generator_channel',
        ];
        if (settingsKeys.includes(chDef.key)) {
          updateGuildSetting(guild.id, chDef.key, ch.id);
        }
      }
    }

    // 3. Post interactive panels automatically
    if (channelMap.verify_channel) {
      await channelMap.verify_channel.send(buildVerifyPanel()).catch(() => {});
    }
    if (channelMap.roles_channel) {
      await channelMap.roles_channel.send(buildRolesPanel(guild.id, getPanelRoles(guild.id))).catch(() => {});
    }
    if (channelMap.tickets_channel) {
      await channelMap.tickets_channel.send(buildTicketPanel()).catch(() => {});
    }

    await interaction.editReply({
      embeds: [
        successEmbed(
          'تم بناء سيرفر الراب العراقي بالكامل وربط كل الإعدادات تلقائياً! 🔥\n\n' +
            '• الرولات والكاستمايز جاهزين\n' +
            '• لوحة التوثيق والرولات والتكتات اننشرت\n' +
            '• الستوديوهات الصوتية المؤقتة واللوجز مفعّلة\n\n' +
            'تأكد فقط أن رول البوت فوق باقي الرولات حتى يقدر يعطيها للأعضاء.',
          '👑 مبروك! السيرفر جاهز'
        ),
      ],
    });
  }
}

module.exports = { handleComponentInteraction };
