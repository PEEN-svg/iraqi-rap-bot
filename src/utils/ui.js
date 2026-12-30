const { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { COLORS, TICKET_TYPES, ALL_PANEL_ROLES } = require('../config/constants');
const { baseEmbed, progressBar } = require('./embeds');

function buildDropMessage(drop, counts, coverUrl = null) {
  const embed = baseEmbed(COLORS.PURPLE)
    .setTitle(`🔥 دروب جديد: ${drop.title}`)
    .setDescription(
      `**الفنان:** ${drop.artist}\n` +
      `**الستايل:** \`${drop.genre}\`\n` +
      `**الرابط:** [اضغط هنا للاستماع](${drop.url})\n\n` +
      `قيّم التراك بالأزرار بالأسفل أو اترك رأيك بالثريد!`
    )
    .addFields(
      { name: '🔥 فاير', value: `**${counts.fire}**`, inline: true },
      { name: '💯 ريسبكت', value: `**${counts.respect}**`, inline: true },
      { name: '📤 الناشر', value: `<@${drop.author_id}>`, inline: true }
    );

  if (coverUrl) {
    embed.setImage(coverUrl);
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`drop_vote:fire:${drop.id}`)
      .setLabel(`فاير (${counts.fire})`)
      .setEmoji('🔥')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId(`drop_vote:respect:${drop.id}`)
      .setLabel(`ريسبكت (${counts.respect})`)
      .setEmoji('💯')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setLabel('استمع الآن')
      .setEmoji('🎧')
      .setStyle(ButtonStyle.Link)
      .setURL(drop.url)
  );

  return { embeds: [embed], components: [row] };
}

function buildBattleMessage(battle, votes) {
  const total = votes.mc1 + votes.mc2;
  const pct1 = total > 0 ? Math.round((votes.mc1 / total) * 100) : 50;
  const pct2 = total > 0 ? Math.round((votes.mc2 / total) * 100) : 50;
  const ended = battle.status === 'ended';

  let statusText = `⏳ ينتهي التصويت: <t:${Math.floor(battle.ends_at / 1000)}:R>`;
  let color = COLORS.CRIMSON;
  if (ended) {
    color = COLORS.PRIMARY;
    if (votes.mc1 > votes.mc2) {
      statusText = `🏆 **الفائز:** <@${battle.mc1_id}>`;
    } else if (votes.mc2 > votes.mc1) {
      statusText = `🏆 **الفائز:** <@${battle.mc2_id}>`;
    } else {
      statusText = '🤝 **النتيجة:** تعادل ناري!';
    }
  }

  const embed = baseEmbed(color)
    .setTitle(ended ? '👑 انتهى الراب باتل!' : '⚔️ راب باتل 1v1 — صوّت للأقوى!')
    .setDescription(
      `**المواجهة:** <@${battle.mc1_id}> 🆚 <@${battle.mc2_id}>\n` +
      `**الموضوع:** ${battle.topic}\n\n` +
      `${statusText}`
    )
    .addFields(
      {
        name: `🔴 الطرف الأول`,
        value: `<@${battle.mc1_id}>\n\`${progressBar(votes.mc1, total, 10)}\` **${pct1}%** (${votes.mc1} صوت)`,
        inline: true,
      },
      {
        name: `🔵 الطرف الثاني`,
        value: `<@${battle.mc2_id}>\n\`${progressBar(votes.mc2, total, 10)}\` **${pct2}%** (${votes.mc2} صوت)`,
        inline: true,
      }
    )
    .setFooter({ text: `معرّف الباتل: #${battle.id} | إجمالي الأصوات: ${total}` });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`battle_vote:mc1:${battle.id}`)
      .setLabel(`الطرف الأول (${votes.mc1})`)
      .setEmoji('🔴')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(ended),
    new ButtonBuilder()
      .setCustomId(`battle_vote:mc2:${battle.id}`)
      .setLabel(`الطرف الثاني (${votes.mc2})`)
      .setEmoji('🔵')
      .setStyle(ButtonStyle.Primary)
      .setDisabled(ended),
    new ButtonBuilder()
      .setCustomId(`battle_end:${battle.id}`)
      .setLabel('إنهاء الباتل')
      .setEmoji('🏁')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(ended)
  );

  return { embeds: [embed], components: [row] };
}

function buildTicketPanel() {
  const embed = baseEmbed(COLORS.PRIMARY)
    .setTitle('🎫 مركز الدعم والتقديم — ساحة الراب العراقي')
    .setDescription(
      'اختر نوع التذكرة من القائمة بالأسفل وسيتم فتح قناة خاصة بينك وبين الإدارة:\n\n' +
      TICKET_TYPES.map((t) => `${t.emoji} **${t.label}** — ${t.description}`).join('\n')
    );

  const menu = new StringSelectMenuBuilder()
    .setCustomId('ticket_open')
    .setPlaceholder('اختر نوع التذكرة...')
    .addOptions(
      TICKET_TYPES.map((t) => ({
        label: t.label,
        description: t.description.slice(0, 100),
        value: t.id,
        emoji: t.emoji,
      }))
    );

  return {
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(menu)],
  };
}

function buildRolesPanel(guildId, panelRoleMap) {
  const configured = ALL_PANEL_ROLES.filter((r) => Boolean(panelRoleMap[r.key]));
  const embed = baseEmbed(COLORS.PURPLE)
    .setTitle('🎭 اختر رولك بالساحة!')
    .setDescription(
      configured.length > 0
        ? 'اضغط على القائمة بالأسفل لإضافة أو إزالة رولاتك بحرية (تخصصك الفني وإشعارات السيرفر):\n\n' +
          configured.map((r) => `<@&${panelRoleMap[r.key]}> — ${r.description}`).join('\n')
        : 'لا توجد رولات مربوطة بعد. شغّل `/build-server` أو اربطها من `/setup role`.'
    );

  const menu = new StringSelectMenuBuilder()
    .setCustomId('role_select')
    .setPlaceholder('اختر تخصصك وإشعاراتك...')
    .setMinValues(0)
    .setMaxValues(Math.min(configured.length, 10))
    .addOptions(
      configured.map((r) => ({
        label: r.name.replace(/^[^\s]+\s/, '').slice(0, 100),
        description: r.description.slice(0, 100),
        value: r.key,
      }))
    );

  return {
    embeds: [embed],
    components: configured.length > 0 ? [new ActionRowBuilder().addComponents(menu)] : [],
  };
}

function buildVerifyPanel() {
  const embed = baseEmbed(COLORS.SUCCESS)
    .setTitle('📜 قوانين الساحة وتوثيق الدخول')
    .setDescription(
      'هلا بيك بكيميونتي الراب العراقي! قبل ما تدخل الساحة التزم بالقوانين:\n\n' +
      '1️⃣ الاحترام واجب بين الكل — لا سب، لا تنمر، ولا إساءة دينية أو طائفية.\n' +
      '2️⃣ يمنع نشر روابط سيرفرات ثانية أو إعلانات عشوائية.\n' +
      '3️⃣ ممنوع سرقة بيتات أو كلمات غيرك ونسبها إلك.\n' +
      '4️⃣ خلّي كل تراك وموضوع بالروم المخصص إله.\n' +
      '5️⃣ الدسّات الفنية بالباتل مقبولة بدون تجريح شخصي.\n\n' +
      'اضغط **توثيق الدخول** بالأسفل لتفعيل حسابك بالسيرفر ✅'
    );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('verify_member')
      .setLabel('توثيق الدخول')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Success)
  );

  return { embeds: [embed], components: [row] };
}

function buildStudioControls(ownerId) {
  const embed = baseEmbed(COLORS.PRIMARY)
    .setTitle('🎙️ تحكم الستوديو الصوتي')
    .setDescription(
      `صاحب الستوديو: <@${ownerId}>\n` +
      'استخدم الأزرار بالأسفل أو أمر `/studio` للتحكم بالروم:'
    );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`studio:lock:${ownerId}`).setLabel('قفل').setEmoji('🔒').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`studio:unlock:${ownerId}`).setLabel('فتح').setEmoji('🔓').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`studio:limit5:${ownerId}`).setLabel('حد 5').setEmoji('👥').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`studio:limit0:${ownerId}`).setLabel('بلا حد').setEmoji('♾️').setStyle(ButtonStyle.Primary)
  );

  return { embeds: [embed], components: [row] };
}

const HELP_CATEGORIES = {
  rap: {
    title: '🎤 أوامر ساحة الراب العراقي',
    items: [
      '`/drop` — نشر تراك أو بيت جديد مع أزرار تقييم وثريد تعليقات',
      '`/battle start` — إطلاق راب باتل 1v1 مع تصويت حي وعداد وقت',
      '`/battle end` — إنهاء باتل نشط وإعلان الفائز',
      '`/cypher prompt` — توليد فكرة سايفر (موضوع، قافية، BPM، عدد البارات)',
      '`/studio rename|limit|lock|unlock|kick` — التحكم بالستوديو الصوتي المؤقت',
    ],
  },
  community: {
    title: '🏆 أوامر التفاعل والرانكات',
    items: [
      '`/rank` — عرض مستواك، نقاط الخبرة، ورتبتك بالساحة',
      '`/leaderboard` — أفضل 10 أعضاء بالخبرة أو الريسبكت',
      '`/respect` — إعطاء نقطة احترام (Respect) لعضو مبدع',
    ],
  },
  moderation: {
    title: '🛡️ أوامر الإشراف والحماية',
    items: [
      '`/ban` / `/kick` — حظر أو طرد عضو',
      '`/timeout` / `/untimeout` — كتم مؤقت أو فك الكتم',
      '`/warn` / `/warnings` / `/clearwarnings` — نظام التحذيرات',
      '`/clear` — مسح رسائل دفعة واحدة',
      '`/lock` / `/unlock` / `/slowmode` — التحكم بحالة الروم',
    ],
  },
  admin: {
    title: '⚙️ أوامر الإدارة والإعداد',
    items: [
      '`/build-server` — بناء هيكلية رومات ورولات الراب العراقي تلقائياً',
      '`/setup` — إعداد القنوات، الرولات، والحماية التلقائية',
      '`/panel tickets|roles|verify` — نشر لوحات التكتات والرولات والتوثيق',
      '`/announce` — إرسال إعلان رسمي بتنسيق احترافي',
      '`/poll` — إنشاء تصويت سريع',
    ],
  },
  general: {
    title: '📌 أوامر عامة',
    items: [
      '`/help` — عرض قائمة الأوامر التفاعلية',
      '`/owner` — عرض الملف الشخصي لمالك ومطور البوت',
      '`/botinfo` — معلومات البوت وحالته ورابط المالك',
      '`/ping` — فحص سرعة استجابة البوت',
      '`/serverinfo` — معلومات السيرفر',
      '`/userinfo` — معلومات عضو',
      '`/avatar` — عرض صورة البروفايل',
    ],
  },
};

function buildHelpMessage(category = 'rap') {
  const data = HELP_CATEGORIES[category] || HELP_CATEGORIES.rap;
  const ownerId = process.env.OWNER_ID?.trim();
  const embed = baseEmbed(COLORS.PRIMARY)
    .setTitle(data.title)
    .setDescription(data.items.join('\n'))
    .addFields({
      name: '💡 نصيحة سريعة',
      value:
        'استخدم القائمة بالأسفل للتنقل بين أقسام السستم.' +
        (ownerId && /^\d{17,20}$/.test(ownerId) ? `\n👑 **مالك البوت:** <@${ownerId}>` : ''),
    });

  const menu = new StringSelectMenuBuilder()
    .setCustomId('help_menu')
    .setPlaceholder('اختر قسم الأوامر...')
    .addOptions([
      { label: 'ساحة الراب العراقي', value: 'rap', emoji: '🎤', default: category === 'rap' },
      { label: 'التفاعل والرانكات', value: 'community', emoji: '🏆', default: category === 'community' },
      { label: 'الإشراف والحماية', value: 'moderation', emoji: '🛡️', default: category === 'moderation' },
      { label: 'الإدارة والإعداد', value: 'admin', emoji: '⚙️', default: category === 'admin' },
      { label: 'أوامر عامة', value: 'general', emoji: '📌', default: category === 'general' },
    ]);

  return { embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] };
}

module.exports = {
  buildDropMessage,
  buildBattleMessage,
  buildTicketPanel,
  buildRolesPanel,
  buildVerifyPanel,
  buildStudioControls,
  buildHelpMessage,
  HELP_CATEGORIES,
};
