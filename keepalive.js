const https = require("https");

const domain = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : null;

if (!domain) {
  console.log("⚠️ [KEEPALIVE] ما لقيت رابط البوت");
  process.exit(0);
}

console.log(`🔄 [KEEPALIVE] بينج كل 4 دقائق ← ${domain}`);

const RUN_TIME_HOURS = 72;

setTimeout(() => {
  console.log(`⏹️ [KEEPALIVE] انتهى وقت التشغيل (${RUN_TIME_HOURS} ساعة) — البوت وقف.`);
  process.exit(0);
}, RUN_TIME_HOURS * 60 * 60 * 1000);

setInterval(() => {
  https.get(domain, (res) => {
    console.log(`✅ [KEEPALIVE] ${new Date().toLocaleTimeString("ar")} — ${res.statusCode}`);
  }).on("error", (e) => {
    console.log(`⚠️ [KEEPALIVE] فشل: ${e.message}`);
  });
}, 4 * 60 * 1000);
