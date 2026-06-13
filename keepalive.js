const https = require("https");

const domain = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : null;

if (!domain) {
  console.log("⚠️ [KEEPALIVE] ما لقيت رابط البوت");
  process.exit(0);
}

console.log(`🔄 [KEEPALIVE] بينج كل 4 دقائق ← ${domain}`);

setInterval(() => {
  https.get(domain, (res) => {
    console.log(`✅ [KEEPALIVE] ${new Date().toLocaleTimeString("ar")} — ${res.statusCode}`);
  }).on("error", (e) => {
    console.log(`⚠️ [KEEPALIVE] فشل: ${e.message}`);
  });
}, 4 * 60 * 1000);
