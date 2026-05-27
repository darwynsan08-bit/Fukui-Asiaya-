const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  const uptime = process.uptime();
  const h = Math.floor(uptime / 3600);
  const m = Math.floor((uptime % 3600) / 60);
  const s = Math.floor(uptime % 60);

  res.send(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Ryuzaki Bot</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          background: #0a0a0a;
          color: #e0e0e0;
          font-family: 'Segoe UI', sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
        }
        .card {
          background: #111;
          border: 1px solid #222;
          border-radius: 16px;
          padding: 40px;
          max-width: 480px;
          width: 90%;
          text-align: center;
          box-shadow: 0 0 40px rgba(255,100,0,0.08);
        }
        .title {
          font-size: 28px;
          font-weight: bold;
          color: #ff6a00;
          margin-bottom: 6px;
          letter-spacing: 1px;
        }
        .subtitle {
          font-size: 13px;
          color: #555;
          margin-bottom: 30px;
        }
        .badge {
          display: inline-block;
          background: #1a1a1a;
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 6px 16px;
          font-size: 13px;
          color: #4caf50;
          margin-bottom: 28px;
        }
        .badge::before { content: "● "; }
        .stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 28px;
        }
        .stat {
          background: #1a1a1a;
          border: 1px solid #222;
          border-radius: 10px;
          padding: 14px;
        }
        .stat-label {
          font-size: 11px;
          color: #555;
          margin-bottom: 4px;
        }
        .stat-value {
          font-size: 18px;
          font-weight: bold;
          color: #ff6a00;
        }
        .footer {
          font-size: 12px;
          color: #333;
          border-top: 1px solid #1a1a1a;
          padding-top: 16px;
          margin-top: 4px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="title">⛩️ Ryuzaki Bot ⛩️</div>
        <div class="subtitle">ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ</div>
        <div class="badge">البوت شغّال</div>
        <div class="stats">
          <div class="stat">
            <div class="stat-label">وقت التشغيل</div>
            <div class="stat-value">${h}h ${m}m ${s}s</div>
          </div>
          <div class="stat">
            <div class="stat-label">الحالة</div>
            <div class="stat-value" style="color:#4caf50">Active ✅</div>
          </div>
          <div class="stat">
            <div class="stat-label">المطور</div>
            <div class="stat-value" style="font-size:13px;color:#aaa">داروين</div>
          </div>
          <div class="stat">
            <div class="stat-label">البادئة</div>
            <div class="stat-value">-</div>
          </div>
        </div>
        <div class="footer">Ryuzaki Bot © 2026</div>
      </div>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
