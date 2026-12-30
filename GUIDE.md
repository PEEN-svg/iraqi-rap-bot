# 📘 كتيب إرشادات بوت سستم الراب العراقي (دسكورد + Termux)

دليل كامل يجمع **كل أوامر Termux** و**جميع أوامر البوت في دسكورد (30 أمر سلاش)**.

---

## 1) التشغيل اليومي السريع داخل Termux

| المهمة | الأمر |
| :--- | :--- |
| تشغيل البوت + تحديث تلقائي من GitHub | `cd ~/iraqi-rap-bot && bash start-termux.sh` |
| إنشاء اختصار **`bot`** (مرة وحدة فقط) | `echo "alias bot='cd ~/iraqi-rap-bot && bash start-termux.sh'" >> ~/.bashrc && source ~/.bashrc` |
| تشغيل البوت بعد عمل الاختصار | `bot` |
| إيقاف البوت | `Ctrl + C` |
| إعادة تشغيل البوت بعد تعديل جديد | `Ctrl + C` ثم `bot` |
| تكرار آخر أمر | السهم للأعلى `↑` ثم `Enter` |

سكربت `start-termux.sh` يفعّل `termux-wake-lock`، يفحص GitHub ويسحب أي تحديثات تلقائياً (بدون المساس بـ `.env` أو `data/`)، يحدّث الحزم عند الحاجة، ويعيد تشغيل البوت تلقائياً إذا توقف.

---

## 2) جميع أوامر Termux المهمة

### الإعداد لأول مرة فقط
```bash
pkg update && pkg upgrade -y && pkg install git nodejs -y
cd ~ && git clone https://github.com/PEEN-svg/iraqi-rap-bot.git
cd ~/iraqi-rap-bot
bash termux-setup.sh
```

### إدارة الملفات وتعديل `.env`
- الدخول للمجلد: `cd ~/iraqi-rap-bot`
- عرض الملفات: `ls -la`
- مكانك الحالي: `pwd`
- تعديل التوكن والإعدادات: `nano ~/iraqi-rap-bot/.env` *(الحفظ: `Ctrl + O` ← `Enter` ← `Ctrl + X`)*
- عرض الإعدادات: `cat ~/iraqi-rap-bot/.env`
- قراءة هذا الكتيب: `cat ~/iraqi-rap-bot/GUIDE.md`

### Git و Node.js والصيانة
- تحديث يدوي من GitHub: `cd ~/iraqi-rap-bot && git pull`
- آخر التعديلات: `cd ~/iraqi-rap-bot && git log -n 5 --oneline`
- حالة الملفات: `cd ~/iraqi-rap-bot && git status`
- تحديث الحزم: `cd ~/iraqi-rap-bot && npm install --omit=dev`
- تسجيل الأوامر يدوياً: `cd ~/iraqi-rap-bot && npm run deploy`
- فحص الاختبارات: `cd ~/iraqi-rap-bot && npm test`
- فحص نسخة Node.js (`22.5+` مطلوبة): `node -v`
- تحديث Node.js: `pkg update && pkg upgrade -y && pkg install nodejs -y`

### النسخ الاحتياطي لقاعدة البيانات
```bash
termux-setup-storage
cp ~/iraqi-rap-bot/data/iraqi_rap.sqlite ~/storage/downloads/iraqi_rap_backup.sqlite
```
للاسترجاع:
```bash
mkdir -p ~/iraqi-rap-bot/data
cp ~/storage/downloads/iraqi_rap_backup.sqlite ~/iraqi-rap-bot/data/iraqi_rap.sqlite
```

### التشغيل بالخلفية بـ PM2 (اختياري)
```bash
npm install -g pm2
cd ~/iraqi-rap-bot && pm2 start index.js --name iraqi-rap-bot
pm2 save
```
- الحالة: `pm2 status`
- السجل: `pm2 logs iraqi-rap-bot`
- إعادة التشغيل: `pm2 restart iraqi-rap-bot`
- الإيقاف: `pm2 stop iraqi-rap-bot`

### حل المشاكل الشائعة
- `No such file or directory`: اكتب `cd ~/iraqi-rap-bot && bash start-termux.sh`.
- `DISCORD_TOKEN is missing`: افتح `.env` بأمر `nano ~/iraqi-rap-bot/.env` وأضف التوكن.
- `Used disallowed intents`: فعّل **Server Members Intent** و**Message Content Intent** بـ Discord Developer Portal.
- `node:sqlite` غير موجود: حدّث Node.js (`pkg update && pkg upgrade -y && pkg install nodejs -y`).
- تكرار الردود (نسختين شغالة): `pkill -f "node index.js"` ثم `bot`.
- بقاء Termux شغال 24/7: إعدادات التلفون ← التطبيقات ← **Termux** ← البطارية ← **Unrestricted / غير مقيّد**.

---

## 3) متغيرات `.env` وربط البروفايل
```env
DISCORD_TOKEN=توكن_البوت
CLIENT_ID=آي_دي_التطبيق
GUILD_ID=آي_دي_سيرفرك
AUTO_DEPLOY=true
DATABASE_PATH=./data/iraqi_rap.sqlite

OWNER_ID=آي_دي_حسابك_الشخصي
OWNER_TITLE=مؤسس ومطور البوت
OWNER_BIO=نبذة عنك
OWNER_YOUTUBE=
OWNER_INSTAGRAM=
OWNER_SPOTIFY=
```
- **داخل بروفايل البوت:** Discord Developer Portal ← General Information ← Description ← اكتب `Owner & Developer: @يوزرك` ← Save.
- **داخل بروفايلك:** Discord ← Edit Profile ← About Me ← اكتب `@يوزر_البوت`.

---

## 4) جميع أوامر البوت في دسكورد (30 أمر سلاش)

### 🎤 ساحة الراب العراقي
- `/drop` — نشر تراك/بيت مع تقييم (`🔥 فاير` / `💯 ريسبكت`) وثريد تعليقات تلقائي.
- `/battle start` — إطلاق راب باتل 1v1 مع موضوع ومدة وتصويت حي.
- `/battle end` — إنهاء باتل نشط مبكراً وإعلان الفائز.
- `/cypher prompt` — توليد فكرة سايفر (موضوع + قافية + BPM + بارات).
- `/studio rename` — تغيير اسم الستوديو الصوتي المؤقت.
- `/studio limit` — تحديد الحد الأقصى للأعضاء (`0` = بلا حد).
- `/studio lock` — قفل الستوديو الصوتي.
- `/studio unlock` — فتح الستوديو الصوتي.
- `/studio kick` — طرد عضو من الستوديو.

### 🏆 التفاعل والرانكات والريسبكت
- `/rank` — بطاقة المستوى والخبرة والرتبة ووقت الصوت والريسبكت.
- `/leaderboard` — توب 10 حسب `XP` أو `Respect`.
- `/respect` — إعطاء نقطة احترام (`Respect`) كل 12 ساعة.

الرتب: `LVL 0+` مستمع | `LVL 3+` ابن الساحة | `LVL 7+` كاتب بارات | `LVL 12+` أندركراوند | `LVL 20+` صاحب دروبات | `LVL 30+` وحش الباتل | `LVL 45+` ليجند الساحة العراقية.

### 🛡️ الإشراف والحماية
- `/ban` / `/kick` — حظر أو طرد عضو.
- `/timeout` / `/untimeout` — كتم مؤقت أو فك الكتم.
- `/warn` / `/warnings` / `/clearwarnings` — نظام التحذيرات.
- `/clear` — مسح من 1 إلى 100 رسالة.
- `/lock` / `/unlock` / `/slowmode` — التحكم بالقناة.

### ⚙️ الإدارة والإعداد
- `/build-server` — بناء هيكلية رومات ورولات الراب العراقي تلقائياً ونشر اللوحات.
- `/setup status` — عرض الإعدادات الحالية.
- `/setup channel` — تحديد (`welcome_channel`, `leave_channel`, `log_channel`, `ticket_log_channel`, `drops_channel`, `battle_channel`).
- `/setup category` — تحديد (`ticket_category`, `voice_category`).
- `/setup voice-generator` — تحديد روم `Join to Create`.
- `/setup role` — تحديد (`staff_role`, `auto_role`, `verify_role`).
- `/setup panel-role` — ربط رول بلوحة اختيار الرولات.
- `/setup toggle` — تفعيل/إيقاف (`anti_invite`, `anti_spam`, `xp_enabled`).
- `/panel` — نشر لوحة (`tickets`, `roles`, `verify`).
- `/announce` — إعلان رسمي بتنسيق Embed.
- `/poll` — تصويت بخيارات مفصولة بـ `|`.

### 📌 الأوامر العامة وربط المالك
- `/help` — قائمة الأوامر التفاعلية (مع منشن المالك).
- `/owner` — بطاقة الملف الشخصي لمالك ومطور البوت.
- `/botinfo` — معلومات البوت وحالته وزر ملف المالك ودعوة البوت.
- `/ping` — سرعة الاستجابة.
- `/serverinfo` — معلومات السيرفر.
- `/userinfo` — معلومات عضو.
- `/avatar` — عرض صورة البروفايل بدقة عالية.
