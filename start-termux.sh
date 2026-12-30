#!/data/data/com.termux/files/usr/bin/bash

# Acquire Termux wake lock so Android doesn't put the bot to sleep
if command -v termux-wake-lock >/dev/null 2>&1; then
  termux-wake-lock
  echo "[OK] تم تفعيل termux-wake-lock لمنع النظام من إيقاف البوت."
fi

# Auto-update from GitHub while keeping .env and data/ completely safe
auto_update() {
  if [ ! -d .git ] || ! command -v git >/dev/null 2>&1; then
    return 0
  fi

  echo "[UPDATE] جاري التحقق من التحديثات على GitHub..."
  if ! git fetch origin main --quiet 2>/dev/null; then
    echo "[UPDATE] ⚠️ تعذر الاتصال بـ GitHub حالياً — سيتم التشغيل بالنسخة الحالية."
    return 0
  fi

  LOCAL=$(git rev-parse HEAD 2>/dev/null)
  REMOTE=$(git rev-parse origin/main 2>/dev/null)

  if [ -n "$LOCAL" ] && [ -n "$REMOTE" ] && [ "$LOCAL" != "$REMOTE" ]; then
    PKG_CHANGED=$(git diff --name-only "$LOCAL" "$REMOTE" -- package.json package-lock.json 2>/dev/null)
    if git pull --ff-only origin main; then
      echo "[UPDATE] ✅ تم تحميل آخر التعديلات من GitHub بنجاح!"
      if [ -n "$PKG_CHANGED" ]; then
        echo "[UPDATE] جاري تحديث الحزم (npm install)..."
        npm install --omit=dev
      fi
    else
      echo "[UPDATE] ⚠️ تعذر التحديث التلقائي (ربما توجد تعديلات محلية) — سيتم التشغيل بالنسخة الحالية."
    fi
  else
    echo "[UPDATE] البوت محدّث على آخر نسخة."
  fi
}

cleanup() {
  echo ""
  echo "[STOP] تم إيقاف البوت."
  if command -v termux-wake-unlock >/dev/null 2>&1; then
    termux-wake-unlock
  fi
  exit 0
}

trap cleanup INT TERM

auto_update

echo "[START] جاري تشغيل بوت الراب العراقي (إعادة تشغيل تلقائية عند أي توقف)..."
while true; do
  node index.js
  CODE=$?
  echo "[RESTART] توقف البوت (كود: $CODE). إعادة التشغيل خلال 5 ثوانٍ... (Ctrl+C للإيقاف)"
  sleep 5
done
