#!/bin/bash
# أوقف العمليات القديمة على البورتات المحددة فقط
fuser -k 2006/tcp 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true
sleep 2
npm start
