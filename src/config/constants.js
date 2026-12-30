const COLORS = {
  PRIMARY: 0xd4af37,   // ذهبي ستريت / كلاسيك هيب هوب
  DARK: 0x141414,      // أسود فحمي
  CRIMSON: 0xc0392b,   // أحمر للأخطاء والعقوبات والباتل
  SUCCESS: 0x2ecc71,   // أخضر للتأكيد
  INFO: 0x3498db,      // أزرق للمعلومات
  PURPLE: 0x8e44ad,    // بنفسجي للتراكات والسايفر
  WARNING: 0xf39c12,   // برتقالي للتحذيرات
};

const RAP_RANKS = [
  { minLevel: 0, name: '🎧 مستمع (Listener)', badge: 'LVL 0+' },
  { minLevel: 3, name: '🚶 ابن الساحة (Newcomer)', badge: 'LVL 3+' },
  { minLevel: 7, name: '📝 كاتب بارات (Rhyme Writer)', badge: 'LVL 7+' },
  { minLevel: 12, name: '🎤 أندركراوند (Underground MC)', badge: 'LVL 12+' },
  { minLevel: 20, name: '🔥 صاحب دروبات (Hitmaker)', badge: 'LVL 20+' },
  { minLevel: 30, name: '⚔️ وحش الباتل (Battle King)', badge: 'LVL 30+' },
  { minLevel: 45, name: '👑 ليجند الساحة العراقية (Legend)', badge: 'LVL 45+' },
];

const TICKET_TYPES = [
  {
    id: 'support',
    label: 'دعم فني ومساعدة',
    description: 'مشكلة بالسيرفر، استفسار، أو طلب مساعدة من الإدارة',
    emoji: '🛠️',
    prefix: 'support',
  },
  {
    id: 'artist_verify',
    label: 'تقديم على رول رابر / بروديوسر',
    description: 'ارسل أعمالك حتى تتوثق برول الفنان المعتمد بالساحة',
    emoji: '🎤',
    prefix: 'artist',
  },
  {
    id: 'collab',
    label: 'تعاون / كرو / شراكة',
    description: 'لإقامة فعاليات، سايفر مشترك، أو شراكة بين السيرفرات',
    emoji: '🤝',
    prefix: 'collab',
  },
  {
    id: 'report',
    label: 'بلاغ أو شكوى',
    description: 'الإبلاغ عن مخالفة، سب، أو سرقة حقوق تراك/بيت',
    emoji: '🚩',
    prefix: 'report',
  },
];

const CRAFT_ROLES = [
  { key: 'rapper', name: '🎤 رابر | Rapper', color: 0xd4af37, description: 'إم سي أو رابر يقدّم تراكات أو فريستايل' },
  { key: 'producer', name: '🎹 بروديوسر | Producer', color: 0x9b59b6, description: 'إنتاج وتوزيع موسيقي متكامل' },
  { key: 'beatmaker', name: '🥁 بيت ميكر | Beatmaker', color: 0x3498db, description: 'صناعة البيتات (Trap / Boom Bap / Drill)' },
  { key: 'engineer', name: '🎚️ مكس وماستر | Engineer', color: 0x1abc9c, description: 'هندسة صوتية، تسجيل، مكس وماستر' },
  { key: 'lyricist', name: '✍️ كاتب نصوص | Lyricist', color: 0xe67e22, description: 'كتابة كلمات وبارات وقوافي' },
  { key: 'designer', name: '🎨 مصمم كفرات | Visuals', color: 0xe91e63, description: 'تصميم أغلفة، مونتاج، وفيديو كليبات' },
  { key: 'listener', name: '🎧 مستمع | Fan', color: 0x95a5a6, description: 'داعم ومتابع لساحة الراب العراقي' },
];

const PING_ROLES = [
  { key: 'ping_drops', name: '🔔 إشعارات الدروبات', color: 0xf1c40f, description: 'إشعار عند نزول تراك أو بيت جديد' },
  { key: 'ping_cypher', name: '🔔 إشعارات السايفر والباتل', color: 0xe74c3c, description: 'إشعار عند فتح سايفر أو باتل 1v1' },
  { key: 'ping_events', name: '🔔 إشعارات الفعاليات', color: 0x2ecc71, description: 'إشعارات المسابقات واللايفات الصوتية' },
];

const ALL_PANEL_ROLES = [...CRAFT_ROLES, ...PING_ROLES];

const TRACK_GENRES = [
  { name: 'Trap / تراب', value: 'Trap' },
  { name: 'Boom Bap / بوم باب', value: 'Boom Bap' },
  { name: 'Drill / دريل', value: 'Drill' },
  { name: 'Old School / أولد سكول', value: 'Old School' },
  { name: 'Melodic / ميلوديك', value: 'Melodic' },
  { name: 'Conscious / هادف', value: 'Conscious' },
  { name: 'Freestyle / فريستايل', value: 'Freestyle' },
  { name: 'Beat / بيت فقط', value: 'Beat' },
];

const CYPHER_PROMPTS = [
  {
    topic: 'بغداد بالليل — شوارع، أضواء، وقصة ما تنقال بالنهار',
    rhyme: 'درب / حرب / قلب / صعب',
    bpm: '92 BPM (Boom Bap)',
    bars: '16 بار',
  },
  {
    topic: 'من الصفر إلى القمة — التعب اللي محد يشوفه ورا المايك',
    rhyme: 'نار / قرار / مشوار / ستار',
    bpm: '140 BPM (Trap)',
    bars: '12 بار',
  },
  {
    topic: 'رسالة إلى كل واحد قلل من حلمك أول ما بديت',
    rhyme: 'صوت / سكوت / فوت / تابوت',
    bpm: '142 BPM (UK/Iraqi Drill)',
    bars: '16 بار',
  },
  {
    topic: 'الولاء والصحاب — منو يبقى وياك من تطفي الأضواء؟',
    rhyme: 'وفا / جفا / طفى / صفى',
    bpm: '88 BPM (Old School)',
    bars: '16 بار',
  },
  {
    topic: 'الساحة العراقية اليوم: حقيقية لو بس ترند؟',
    rhyme: 'كلام / مقام / ظلام / زحام',
    bpm: '96 BPM (Classic Hip-Hop)',
    bars: '16 بار',
  },
  {
    topic: 'المطر والشاي والستوديو — لحظة كتابة بار يغيّر كلشي',
    rhyme: 'ورق / حرق / فرق / شرق',
    bpm: '84 BPM (Lo-Fi Rap)',
    bars: '8 بارات',
  },
  {
    topic: 'دس تخيلي بدون ذكر أسماء — أسلوب القوة والبانشلاين',
    rhyme: 'قافيه / صافيه / طافيه / كافيه',
    bpm: '136 BPM (Hard Trap)',
    bars: '16 بار',
  },
  {
    topic: 'من دجلة والفرات إلى كل العالم — الهوية بالفن',
    rhyme: 'تراب / باب / حساب / جواب',
    bpm: '90 BPM (Boom Bap / Oriental)',
    bars: '16 بار',
  },
];

const SERVER_BLUEPRINT = {
  roles: [
    { key: 'admin', name: '👑 إدارة | Admin', color: 0xe74c3c, hoist: true },
    { key: 'staff', name: '🛡️ مودريتور | Mod', color: 0x3498db, hoist: true },
    { key: 'vip', name: '💎 داعم الساحة | VIP', color: 0xf1c40f, hoist: true },
    ...ALL_PANEL_ROLES.map((r) => ({ key: r.key, name: r.name, color: r.color, hoist: r.key === 'rapper' || r.key === 'producer' })),
    { key: 'member', name: '👥 عضو | Member', color: 0x7f8c8d, hoist: false },
  ],
  categories: [
    {
      name: '━━━ البوابة والترحيب ━━━',
      channels: [
        { name: '👋・الترحيب', type: 'text', key: 'welcome_channel', readonly: true },
        { name: '📜・القوانين-والتوثيق', type: 'text', key: 'verify_channel', readonly: true },
        { name: '📢・الإعلانات', type: 'text', key: 'announcements_channel', readonly: true },
        { name: '🎭・اختر-رولاتك', type: 'text', key: 'roles_channel', readonly: true },
      ],
    },
    {
      name: '━━━ الساحة العامة ━━━',
      channels: [
        { name: '💬・الشات-العام', type: 'text', key: 'general_channel' },
        { name: '😂・ميمز-وتصاميم', type: 'text', key: 'memes_channel' },
        { name: '🤖・اوامر-البوت', type: 'text', key: 'bot_commands_channel' },
      ],
    },
    {
      name: '━━━ الراب والإنتاج ━━━',
      channels: [
        { name: '🔥・دروبات-الأعضاء', type: 'text', key: 'drops_channel' },
        { name: '🥁・بيتات-وتعاون', type: 'text', key: 'beats_channel' },
        { name: '✍️・كلمات-وبارات', type: 'text', key: 'lyrics_channel' },
        { name: '🎚️・مكس-وماستر', type: 'text', key: 'mix_channel' },
      ],
    },
    {
      name: '━━━ السايفر والباتل ━━━',
      channels: [
        { name: '⚔️・ساحة-الباتل', type: 'text', key: 'battle_channel' },
        { name: '🎙️・السايفر-العام', type: 'text', key: 'cypher_channel' },
      ],
    },
    {
      name: '━━━ الستوديوهات الصوتية ━━━',
      key: 'voice_category',
      channels: [
        { name: '➕・افتح-ستوديو', type: 'voice', key: 'voice_generator_channel' },
        { name: '🎙️・لايف-السايفر', type: 'voice', key: 'cypher_voice' },
        { name: '🎧・جلسة-استماع', type: 'voice', key: 'listening_voice' },
      ],
    },
    {
      name: '━━━ الدعم الفني ━━━',
      key: 'ticket_category',
      channels: [
        { name: '🎫・افتح-تكت', type: 'text', key: 'tickets_channel', readonly: true },
      ],
    },
    {
      name: '━━━ الإدارة واللوجز ━━━',
      staffOnly: true,
      channels: [
        { name: '🛡️・شات-الإدارة', type: 'text', key: 'staff_chat' },
        { name: '📋・سجل-السيرفر', type: 'text', key: 'log_channel' },
        { name: '🗂️・سجل-التكتات', type: 'text', key: 'ticket_log_channel' },
      ],
    },
  ],
};

function getRankForLevel(level) {
  let current = RAP_RANKS[0];
  for (const rank of RAP_RANKS) {
    if (level >= rank.minLevel) current = rank;
  }
  return current;
}

function xpForNextLevel(level) {
  return 100 + level * 55;
}

module.exports = {
  COLORS,
  RAP_RANKS,
  TICKET_TYPES,
  CRAFT_ROLES,
  PING_ROLES,
  ALL_PANEL_ROLES,
  TRACK_GENRES,
  CYPHER_PROMPTS,
  SERVER_BLUEPRINT,
  getRankForLevel,
  xpForNextLevel,
};
