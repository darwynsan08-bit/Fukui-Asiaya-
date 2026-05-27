const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

const START_TIME = Date.now();

app.get("/", (req, res) => {
  const config = (() => {
    try { return require("./config.json"); } catch { return {}; }
  })();
  const BOTNAME = config.BOTNAME || "Ryuzaki Bot";
  const PREFIX  = config.PREFIX  || "-";

  res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${BOTNAME}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }

    body {
      background: #060610;
      font-family: 'Tajawal', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    /* خلفية متحركة */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background:
        radial-gradient(ellipse at 20% 50%, rgba(255,80,0,0.07) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 20%, rgba(120,0,255,0.07) 0%, transparent 60%);
      pointer-events: none;
    }

    .container {
      width: 92%;
      max-width: 520px;
      position: relative;
      z-index: 1;
    }

    /* البطاقة الرئيسية */
    .card {
      background: linear-gradient(145deg, #0e0e1a, #12121f);
      border: 1px solid #1e1e35;
      border-radius: 24px;
      padding: 36px 32px 28px;
      box-shadow:
        0 0 0 1px rgba(255,100,0,0.05),
        0 20px 60px rgba(0,0,0,0.6),
        inset 0 1px 0 rgba(255,255,255,0.03);
    }

    /* الهيدر */
    .header {
      text-align: center;
      margin-bottom: 28px;
    }
    .dragon-icon {
      font-size: 52px;
      line-height: 1;
      margin-bottom: 10px;
      display: block;
      filter: drop-shadow(0 0 12px rgba(255,100,0,0.5));
      animation: pulse 3s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); filter: drop-shadow(0 0 12px rgba(255,100,0,0.5)); }
      50%       { transform: scale(1.06); filter: drop-shadow(0 0 22px rgba(255,100,0,0.8)); }
    }
    .bot-name {
      font-size: 26px;
      font-weight: 900;
      color: #fff;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    .bot-name span { color: #ff6a00; }
    .dev-tag {
      font-size: 12px;
      color: #444;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    /* شارة الحالة */
    .status-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(76,175,80,0.08);
      border: 1px solid rgba(76,175,80,0.2);
      border-radius: 50px;
      padding: 8px 20px;
      margin: 0 auto 28px;
      width: fit-content;
      font-size: 14px;
      font-weight: 700;
      color: #4caf50;
    }
    .dot {
      width: 8px; height: 8px;
      background: #4caf50;
      border-radius: 50%;
      animation: blink 1.5s ease-in-out infinite;
      flex-shrink: 0;
    }
    @keyframes blink {
      0%, 100% { opacity: 1; box-shadow: 0 0 6px #4caf50; }
      50%       { opacity: 0.3; box-shadow: none; }
    }

    /* الإحصائيات */
    .stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 16px;
    }
    .stat {
      background: #0a0a14;
      border: 1px solid #1a1a2e;
      border-radius: 14px;
      padding: 16px 14px;
      text-align: center;
      transition: border-color 0.3s;
    }
    .stat:hover { border-color: #ff6a0040; }
    .stat-icon { font-size: 20px; margin-bottom: 6px; }
    .stat-label {
      font-size: 11px;
      color: #444;
      margin-bottom: 6px;
      letter-spacing: 0.5px;
    }
    .stat-value {
      font-size: 17px;
      font-weight: 700;
      color: #ff6a00;
      font-variant-numeric: tabular-nums;
    }
    .stat-value.green  { color: #4caf50; }
    .stat-value.purple { color: #9c6cff; font-size: 22px; }
    .stat-value.white  { color: #e0e0e0; font-size: 15px; }

    /* الوقت الحالي - بطاقة كاملة */
    .time-card {
      background: #0a0a14;
      border: 1px solid #1a1a2e;
      border-radius: 14px;
      padding: 16px;
      text-align: center;
      margin-bottom: 16px;
    }
    .time-label {
      font-size: 11px;
      color: #444;
      margin-bottom: 6px;
      letter-spacing: 0.5px;
    }
    .time-display {
      font-size: 32px;
      font-weight: 900;
      color: #ff6a00;
      letter-spacing: 3px;
      font-variant-numeric: tabular-nums;
      text-shadow: 0 0 20px rgba(255,106,0,0.4);
    }
    .date-display {
      font-size: 13px;
      color: #555;
      margin-top: 4px;
      font-variant-numeric: tabular-nums;
    }

    /* فوتر */
    .footer {
      text-align: center;
      font-size: 11px;
      color: #282838;
      padding-top: 16px;
      border-top: 1px solid #111120;
      letter-spacing: 1px;
    }
  </style>
</head>
<body>
<div class="container">
  <div class="card">

    <div class="header">
      <span class="dragon-icon">🐉</span>
      <div class="bot-name">⛩️ <span>${BOTNAME}</span> ⛩️</div>
      <div class="dev-tag">ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ</div>
    </div>

    <div class="status-badge">
      <div class="dot"></div>
      البوت يعمل الآن
    </div>

    <!-- الوقت الحالي -->
    <div class="time-card">
      <div class="time-label">🕐 الوقت الحالي</div>
      <div class="time-display" id="clock">--:--:--</div>
      <div class="date-display" id="date-display">--/--/----</div>
    </div>

    <!-- إحصائيات -->
    <div class="stats">
      <div class="stat">
        <div class="stat-icon">⏱️</div>
        <div class="stat-label">وقت التشغيل</div>
        <div class="stat-value" id="uptime">0s</div>
      </div>
      <div class="stat">
        <div class="stat-icon">✅</div>
        <div class="stat-label">الحالة</div>
        <div class="stat-value green">نشط</div>
      </div>
      <div class="stat">
        <div class="stat-icon">🔧</div>
        <div class="stat-label">البادئة (prefix)</div>
        <div class="stat-value purple">${PREFIX}</div>
      </div>
      <div class="stat">
        <div class="stat-icon">👑</div>
        <div class="stat-label">المطور</div>
        <div class="stat-value white">داروين</div>
      </div>
    </div>

    <div class="footer">Ryuzaki Bot © 2026 — All Rights Reserved</div>
  </div>
</div>

<script>
  const startTs = ${START_TIME};

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatUptime(ms) {
    const total = Math.floor(ms / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (d > 0) return d + 'يوم ' + pad(h) + ':' + pad(m) + ':' + pad(s);
    return pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  const DAYS_AR   = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو',
                     'يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  function tick() {
    const now = new Date();

    // ساعة
    document.getElementById('clock').textContent =
      pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());

    // تاريخ
    document.getElementById('date-display').textContent =
      DAYS_AR[now.getDay()] + ' — ' + now.getDate() + ' ' + MONTHS_AR[now.getMonth()] + ' ' + now.getFullYear();

    // وقت التشغيل
    document.getElementById('uptime').textContent = formatUptime(Date.now() - startTs);
  }

  tick();
  setInterval(tick, 1000);
</script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
