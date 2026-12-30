#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "=========================================="
echo "  إعداد بوت الراب العراقي على Termux"
echo "=========================================="

# Ensure required Termux packages exist
if ! command -v node >/dev/null 2>&1; then
  echo "[*] جاري تثبيت Node.js..."
  pkg update -y && pkg install -y nodejs
fi

NODE_VER=$(node -v)
echo "[OK] Node.js version: $NODE_VER"

# Check Node version >= 22.5 for built-in node:sqlite
node -e "
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 5)) {
  console.error('[ERROR] تحتاج Node.js 22.5 أو أحدث. شغّل: pkg update && pkg upgrade -y && pkg install nodejs');
  process.exit(1);
}
"

if [ ! -f .env ]; then
  cp .env.example .env
  echo ""
  echo "أدخل بيانات البوت (اضغط Enter للتخطي للاختياري):"
  read -r -p "DISCORD_TOKEN (توكن البوت): " INPUT_TOKEN
  read -r -p "CLIENT_ID (آي دي التطبيق - اختياري): " INPUT_CLIENT_ID
  read -r -p "GUILD_ID (آي دي السيرفر للتسجيل الفوري - اختياري): " INPUT_GUILD_ID
  read -r -p "OWNER_ID (آي دي حسابك الشخصي - اختياري): " INPUT_OWNER_ID

  INPUT_TOKEN="$INPUT_TOKEN" INPUT_CLIENT_ID="$INPUT_CLIENT_ID" INPUT_GUILD_ID="$INPUT_GUILD_ID" INPUT_OWNER_ID="$INPUT_OWNER_ID" node -e "
const fs = require('node:fs');
let env = fs.readFileSync('.env', 'utf8');
const pairs = {
  DISCORD_TOKEN: process.env.INPUT_TOKEN,
  CLIENT_ID: process.env.INPUT_CLIENT_ID,
  GUILD_ID: process.env.INPUT_GUILD_ID,
  OWNER_ID: process.env.INPUT_OWNER_ID,
};
for (const [key, val] of Object.entries(pairs)) {
  if (!val) continue;
  const re = new RegExp('^' + key + '=.*$', 'm');
  if (re.test(env)) {
    env = env.replace(re, () => key + '=' + val);
  } else {
    env += '\n' + key + '=' + val;
  }
}
fs.writeFileSync('.env', env, 'utf8');
"
  echo "[OK] تم حفظ الإعدادات داخل ملف .env"
else
  echo "[OK] ملف .env موجود مسبقاً (ما تم تعديله)."
fi

echo "[*] جاري تثبيت الحزم (npm install)..."
npm install --omit=dev

echo ""
echo "=========================================="
echo "  تم الإعداد بنجاح! لتشغيل البوت:"
echo "    bash start-termux.sh"
echo "=========================================="
