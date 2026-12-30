#!/data/data/com.termux/files/usr/bin/bash

# Acquire Termux wake lock so Android doesn't put the bot to sleep
if command -v termux-wake-lock >/dev/null 2>&1; then
  termux-wake-lock
  echo "[OK] تم تفعيل termux-wake-lock لمنع النظام من إيقاف البوت."
fi

cleanup() {
  echo ""
  echo "[STOP] تم إيقاف البوت."
  if command -v termux-wake-unlock >/dev/null 2>&1; then
    termux-wake-unlock
  fi
  exit 0
}

trap cleanup INT TERM

echo "[START] جاري تشغيل بوت الراب العراقي (إعادة تشغيل تلقائية عند أي توقف)..."
while true; do
  node index.js
  CODE=$?
  echo "[RESTART] توقف البوت (كود: $CODE). إعادة التشغيل خلال 5 ثوانٍ... (Ctrl+C للإيقاف)"
  sleep 5
done
