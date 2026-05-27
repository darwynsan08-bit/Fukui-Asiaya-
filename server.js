const express = require("express");
const https = require("https");
const http = require("http");
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ryuzaki Bot</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #08080f;
      font-family: 'Segoe UI', Tahoma, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .box {
      text-align: center;
      padding: 48px 40px;
      background: #0f0f1c;
      border: 1px solid #1a1a2e;
      border-radius: 20px;
      box-shadow: 0 0 60px rgba(0,0,0,0.5);
      min-width: 300px;
    }
    .dot-wrap { margin-bottom: 24px; }
    .dot {
      width: 18px; height: 18px;
      background: #4caf50;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 12px #4caf50, 0 0 24px rgba(76,175,80,0.4);
      animation: glow 1.5s ease-in-out infinite;
    }
    @keyframes glow {
      0%, 100% { box-shadow: 0 0 12px #4caf50, 0 0 24px rgba(76,175,80,0.4); }
      50%       { box-shadow: 0 0 20px #4caf50, 0 0 40px rgba(76,175,80,0.6); }
    }
    .name { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 10px; letter-spacing: 1px; }
    .status { font-size: 15px; color: #4caf50; font-weight: 600; }
  </style>
</head>
<body>
  <div class="box">
    <div class="dot-wrap"><span class="dot"></span></div>
    <div class="name">🐉 Ryuzaki Bot</div>
    <div class="status">متصل ✅</div>
  </div>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  startPing();
});

function startPing() {
  let domain = null;

  if (process.env.REPLIT_DEV_DOMAIN) {
    domain = `https://${process.env.REPLIT_DEV_DOMAIN}`;
  } else if (process.env.REPL_SLUG && process.env.REPL_OWNER) {
    domain = `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
  }

  if (!domain) {
    console.log("⚠️ [PING] تعذّر تحديد رابط البوت");
    return;
  }

  const INTERVAL = 4 * 60 * 1000;

  setInterval(() => {
    https.get(domain, (res) => {
      console.log(`✅ [PING] نشط — ${new Date().toLocaleTimeString("ar")} — ${res.statusCode}`);
    }).on("error", (err) => {
      console.log(`⚠️ [PING] فشل: ${err.message}`);
    });
  }, INTERVAL);

  console.log(`🔄 [PING] كل 4 دقائق → ${domain}`);
}
