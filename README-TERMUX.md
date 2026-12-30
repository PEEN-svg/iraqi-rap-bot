# 📱 تشغيل بوت الراب العراقي على Termux (جهازك هو الهوست)

هذا الملف مجهز خصيصاً لتشغيل البوت على **Android Termux** بأقل خطوات ممكنة، مع **تسجيل أوامر تلقائي**، **إعادة تشغيل تلقائية** إذا انقطع النت أو صار خطأ، ودعم **`termux-wake-lock`** حتى النظام ما ينيّم البوت.

---

## 1️⃣ تجهيز Termux (مرة واحدة فقط)
افتح Termux واكتب:
```bash
pkg update && pkg upgrade -y
pkg install nodejs unzip -y
termux-setup-storage
```
*(اضغط **Allow / سماح** لما يطلب صلاحية الوصول للملفات.)*

---

## 2️⃣ نسخ ملف الـ Zip وفك الضغط
بعد ما تحمّل **`iraqi-rap-bot-termux.zip`** إلى مجلد **Downloads / التنزيلات** بجهازك:
```bash
cp ~/storage/downloads/iraqi-rap-bot-termux.zip ~
cd ~
unzip -o iraqi-rap-bot-termux.zip
cd iraqi-rap-bot
```

---

## 3️⃣ الإعداد السريع (يثبّت الحزم ويسألك عن التوكن)
```bash
bash termux-setup.sh
```
راح يطلب منك:
- **`DISCORD_TOKEN`** — توكن البوت من [Discord Developer Portal](https://discord.com/developers/applications) *(تأكد مفعّل Server Members Intent و Message Content Intent)*.
- **`CLIENT_ID`** — آي دي التطبيق *(اختياري)*.
- **`GUILD_ID`** — آي دي سيرفرك حتى تظهر الأوامر فوراً *(اختياري)*.
- **`OWNER_ID`** — آي دي حسابك الشخصي حتى يظهر ملفك بأمر `/owner` *(اختياري — ويلتقط مالك التطبيق تلقائياً إذا تركته فارغ)*.

*(تقدر تعدّل البيانات بأي وقت بأمر: `nano .env`)*

---

## 4️⃣ تشغيل البوت
```bash
bash start-termux.sh
```
أول ما تشوف:
- `[READY] Logged in as ...`
- `[AUTO-DEPLOY] ✅ Registered 30 commands...`

ادخل دسكورد واكتب **`/build-server`** أو **`/help`**!

---

## 5️⃣ حتى البوت يبقى شغال 24/7 وما يطفيه الأندرويد
1. **إعدادات البطارية:** ادخل إعدادات التلفون → التطبيقات → **Termux** → البطارية → اختار **Unrestricted / غير مقيّد**.
2. **من داخل شريط إشعارات Termux:** لا تسوي `exit` ولا تمسح Termux من التطبيقات الأخيرة — خلّي إشعار `Acquire wakelock` ظاهر (سكربت `start-termux.sh` يفعّله تلقائياً).
3. **تشغيل اختياري بالخلفية مع PM2:**
   ```bash
   npm install -g pm2
   pm2 start index.js --name iraqi-rap-bot
   pm2 save
   ```
   ولرؤية السجل: `pm2 logs iraqi-rap-bot`

---

## 🔧 ملاحظات مهمة
- لإيقاف البوت من `start-termux.sh`: اضغط **`Ctrl + C`** داخل Termux.
- قاعدة البيانات (`data/iraqi_rap.sqlite`) تنحفظ تلقائياً بجهازك.
- لتحديث الأوامر يدوياً بأي وقت: `npm run deploy`.
