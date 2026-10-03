#!/bin/bash
stop_bot_processes() {
  pkill -f '[/]node index$' 2>/dev/null || true
  pkill -f '[/]node .*main\.js$' 2>/dev/null || true
}

stop_bot_processes
sleep 2

KEEPALIVE_PID=""
BOT_PID=""

cleanup() {
  if [ -n "${BOT_PID:-}" ] && kill -0 "$BOT_PID" 2>/dev/null; then
    kill "$BOT_PID" 2>/dev/null || true
  fi
  stop_bot_processes
  if [ -n "${KEEPALIVE_PID:-}" ] && kill -0 "$KEEPALIVE_PID" 2>/dev/null; then
    kill "$KEEPALIVE_PID" 2>/dev/null || true
  fi
}

trap 'cleanup; exit 0' INT TERM
trap cleanup EXIT

node keepalive.js &
KEEPALIVE_PID=$!

while true; do
  stop_bot_processes
  sleep 2

  npm start &
  BOT_PID=$!
  wait "$BOT_PID"
  EXIT_STATUS=$?
  BOT_PID=""

  echo "[SUPERVISOR] عملية البوت توقفت برمز $EXIT_STATUS، إعادة التشغيل خلال 5 ثوانٍ..."
  sleep 5
done
