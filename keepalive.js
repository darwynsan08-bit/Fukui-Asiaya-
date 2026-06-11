const https = require("https");
const fs = require("fs");
const path = require("path");

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const START_FILE = path.join(__dirname, "data", "bot_start_time.json");

if (!fs.existsSync(path.join(__dirname, "data"))) {
  fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
}

if (!fs.existsSync(START_FILE)) {
  fs.writeFileSync(START_FILE, JSON.stringify({ startedAt: Date.now() }));
  console.log("⏱️ [TIMER] تم تسجيل وقت بدء البوت (7 أيام جديدة)");
}

const { startedAt } = JSON.parse(fs.readFileSync(START_FILE));
const startDate = new Date(startedAt).toLocaleString("ar-SA");
console.log(`📅 [TIMER] البوت بدأ: ${startDate}`);

const domain = process.env.REPLIT_DEV_DOMAIN
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : null;

if (!domain) {
  console.log("⚠️ [KEEPALIVE] ما لقيت رابط البوت");
  process.exit(0);
}

console.log(`🔄 [KEEPALIVE] بينج كل 4 دقائق ← ${domain}`);

function deleteTimerFile() {
  try {
    if (fs.existsSync(START_FILE)) {
      fs.unlinkSync(START_FILE);
      console.log("🔄 [TIMER] تم حذف ملف الوقت — سيبدأ من اليوم الأول عند التشغيل القادم");
    }
  } catch (e) {}
}

process.on("SIGTERM", () => {
  console.log("🛑 [TIMER] البوت أُوقف يدوياً — سيُعاد العد من اليوم الأول");
  deleteTimerFile();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("🛑 [TIMER] البوت أُوقف يدوياً — سيُعاد العد من اليوم الأول");
  deleteTimerFile();
  process.exit(0);
});

function checkExpiry() {
  const elapsed = Date.now() - startedAt;
  const remaining = SEVEN_DAYS_MS - elapsed;

  if (remaining <= 0) {
    const days = Math.floor(elapsed / (24 * 60 * 60 * 1000));
    console.log(`\n⏰ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`⏰  انتهت مدة تشغيل البوت (${days} أيام)`);
    console.log(`⏰  جارٍ الإيقاف التلقائي...`);
    console.log(`⏰ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
    deleteTimerFile();
    process.exit(0);
  }

  const daysLeft = Math.floor(remaining / (24 * 60 * 60 * 1000));
  const hoursLeft = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minsLeft = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  return `${daysLeft}ي ${hoursLeft}س ${minsLeft}د`;
}

setInterval(() => {
  const timeLeft = checkExpiry();

  https.get(domain, (res) => {
    console.log(`✅ [KEEPALIVE] ${new Date().toLocaleTimeString("ar")} — ${res.statusCode} | ⏳ متبقي: ${timeLeft}`);
  }).on("error", (e) => {
    console.log(`⚠️ [KEEPALIVE] فشل: ${e.message}`);
  });
}, 4 * 60 * 1000);
