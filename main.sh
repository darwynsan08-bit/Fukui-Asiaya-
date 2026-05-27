#!/bin/bash
fuser -k 2006/tcp 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true
sleep 2

node keepalive.js &

npm start
