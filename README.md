# 🎤 بوت سستم ساحة الراب العراقي | Iraqi Rap System Bot

بوت دسكورد سستم متكامل مصمم خصيصاً لكيميونتي **الراب العراقي** (مبني بـ `discord.js v14` + قاعدة بيانات SQLite مدمجة عبر `node:sqlite` بدون الحاجة لأي تجميع أو إضافات خارجية).

---

## ✨ المميزات الرئيسية

### 1. بناء السيرفر التلقائي (`/build-server`)
بأمر واحد (مع زر تأكيد)، يبني البوت هيكلية كاملة ومنظمة بدون حذف أي روم قديم:
- **رولات جاهزة:** إدارة، مودريتور، VIP، رابر، بروديوسر، بيت ميكر، مكس وماستر، كاتب نصوص، مصمم كفرات، مستمع، ورولات الإشعارات.
- **كاتيجوريات ورومات:** البوابة والترحيب، الساحة العامة، الراب والإنتاج، السايفر والباتل، الستوديوهات الصوتية، الدعم الفني، والإدارة/اللوجز.
- يربط كل القنوات والرولات بالبوت تلقائياً وينشر لوحات **التوثيق** و**اختيار الرولات** و**التذاكر**.

### 2. ميزات خاصة بالراب العراقي
- **`/drop`** — نشر تراك أو بيت جديد (YouTube / SoundCloud / Spotify) مع اختيار الستايل (`Trap`, `Boom Bap`, `Drill`, `Old School`, `Melodic`, `Conscious`, `Freestyle`, `Beat`)، أزرار تقييم حي (`🔥 فاير` و `💯 ريسبكت`)، وفتح ثريد تعليقات تلقائياً لكل تراك.
- **`/battle start` / `/battle end`** — إطلاق مواجهة راب باتل 1v1 مع عداد وقت، شريط تصويت حي يمنع التصويت للمتسابقين أنفسهم، وإنهاء تلقائي عند انتهاء الوقت.
- **`/cypher prompt`** — توليد تحدي سايفر أو فريستايل جاهز (موضوع + قافية + BPM + عدد بارات).
- **الستوديوهات الصوتية المؤقتة (`Join to Create`)** — بمجرد دخول روم `➕・افتح-ستوديو`، يفتح البوت روم باسمك، ينقلك إله، ويرسل أزرار تحكم (`قفل`، `فتح`، `حد 5`، `بلا حد`) مع أوامر `/studio rename|limit|lock|unlock|kick`.

### 3. التفاعل والرانكات (XP & Respect)
- اكتساب XP من الرسائل (مع كولداون ضد السبام) ومن التواجد الصوتي الفعّال.
- رتب ساحة الراب العراقي:
  - `LVL 0+` 🎧 مستمع
  - `LVL 3+` 🚶 ابن الساحة
  - `LVL 7+` 📝 كاتب بارات
  - `LVL 12+` 🎤 أندركراوند
  - `LVL 20+` 🔥 صاحب دروبات
  - `LVL 30+` ⚔️ وحش الباتل
  - `LVL 45+` 👑 ليجند الساحة العراقية
- أوامر: `/rank`، `/leaderboard` (XP أو Respect)، `/respect` (نقطة احترام كل 12 ساعة).

### 4. نظام التذاكر (Tickets)
- لوحة تفاعلية عبر `/panel tickets` تحتوي على:
  - 🛠️ دعم فني ومساعدة
  - 🎤 تقديم على رول رابر / بروديوسر
  - 🤝 تعاون / كرو / شراكة
  - 🚩 بلاغ أو شكوى
- زر **استلام (Claim)** للإدارة وزر **إغلاق** يحفظ نسخة نصية من المحادثة (`transcript.txt`) ويرسلها لروم سجل التكتات قبل حذف القناة.

### 5. الإشراف والحماية واللوجز
- أوامر: `/ban`, `/kick`, `/timeout`, `/untimeout`, `/warn`, `/warnings`, `/clearwarnings`, `/clear`, `/lock`, `/unlock`, `/slowmode`.
- حماية تلقائية (تتخطى الإدارة): منع روابط دعوة دسكورد (`Anti-Invite`) + كتم مؤقت عند السبام (`Anti-Spam`).
- سجل تدقيق (`Logs`) لحذف وتعديل الرسائل، دخول وخروج الأعضاء، العقوبات، والتكتات.

### 6. أوامر عامة وإدارية
- `/setup status|channel|category|voice-generator|role|panel-role|toggle`
- `/panel tickets|roles|verify`
- `/announce` و `/poll`
- `/help` (تفاعلي بالقوائم)، `/ping`, `/serverinfo`, `/userinfo`, `/avatar`

---

## ⚙️ متطلبات التشغيل

- **Node.js `22.5` أو أحدث** (مطلوب لقاعدة البيانات المدمجة `node:sqlite`).
- حساب دسكورد لإنشاء البوت من [Discord Developer Portal](https://discord.com/developers/applications).

---

## 🚀 خطوات التثبيت والتشغيل

### 1. إعداد البوت في Discord Developer Portal
1. أنشئ تطبيق جديد (New Application) وأضف **Bot**.
2. من تبويب **Bot** فعّل هذه الخيارات (**Privileged Gateway Intents**):
   - ✅ **Server Members Intent**
   - ✅ **Message Content Intent**
3. انسخ **Bot Token** و **Application ID (Client ID)**.
4. من **OAuth2 → URL Generator**:
   - فعّل `bot` و `applications.commands`.
   - الصلاحيات المقترحة: `Administrator` (أو الصلاحيات المطلوبة: Manage Roles, Manage Channels, Kick/Ban/Moderate Members, Manage Messages, Send Messages, Attach Files, Read Message History, Create Public Threads, Move Members).
   - ادعُ البوت إلى سيرفرك.

### 2. إعداد ملف البيئة `.env`
انسخ ملف `.env.example` إلى `.env` وأدخل بياناتك:

```bash
cp .env.example .env
```

```env
DISCORD_TOKEN=توكن_البوت_هنا
CLIENT_ID=آي_دي_التطبيق_هنا
GUILD_ID=آي_دي_السيرفر_اختياري_للتسجيل_الفوري
DATABASE_PATH=./data/iraqi_rap.sqlite
```

### 3. تثبيت الحزم وتسجيل الأوامر وتشغيل البوت
```bash
npm install
npm run deploy
npm start
```

### 4. أول خطوة داخل السيرفر
بعد ما يشتغل البوت:
1. ارفع **رول البوت** في إعدادات السيرفر فوق باقي الرولات.
2. اكتب `/build-server` لبناء كل رومات ورولات الراب العراقي وربطها تلقائياً (أو اضبط القنوات يدوياً عبر `/setup`).

---

## 🧪 تشغيل الاختبارات
```bash
npm test
```

## 📁 هيكل المشروع
```text
src/
├── index.js                 # نقطة تشغيل البوت
├── deploy-commands.js       # تسجيل أوامر Slash Commands
├── config/constants.js      # الألوان، الرتب، الرولات، مواضيع السايفر، وهيكلية السيرفر
├── db/database.js           # طبقة قاعدة البيانات SQLite
├── utils/                   # Embeds، صلاحيات، حماية، لوجز، ومكوّنات الواجهة
├── handlers/                # تحميل الأوامر والأحداث ومعالجة الأزرار والقوائم
├── events/                  # أحداث دسكورد (الرسائل، الترحيب، الصوت، اللوجز...)
└── commands/
    ├── admin/               # setup, panel, build-server, announce, poll
    ├── community/           # rank, leaderboard, respect
    ├── general/             # help, ping, serverinfo, userinfo, avatar
    ├── moderation/          # ban, kick, timeout, untimeout, warn, warnings, clearwarnings, clear, lock, unlock, slowmode
    └── rap/                 # drop, battle, cypher, studio
```
