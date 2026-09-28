#!/bin/bash
fuser -k 2006/tcp 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true
sleep 2

node keepalive.js &
KEEPALIVE_PID=$!
BOT_PID=""

cleanup() {
  if [ -n "${BOT_PID:-}" ] && kill -0 "$BOT_PID" 2>/dev/null; then
    kill "$BOT_PID" 2>/dev/null || true
  fi
  if [ -n "${KEEPALIVE_PID:-}" ] && kill -0 "$KEEPALIVE_PID" 2>/dev/null; then
    kill "$KEEPALIVE_PID" 2>/dev/null || true
  fi
}

trap 'cleanup; exit 0' INT TERM
trap cleanup EXIT

while true; do
  npm start &
  BOT_PID=$!
  wait "$BOT_PID"
  EXIT_STATUS=$?
  BOT_PID=""

  echo "[SUPERVISOR] عملية البوت توقفت برمز $EXIT_STATUS، إعادة التشغيل خلال 5 ثوانٍ..."
  sleep 5
done
