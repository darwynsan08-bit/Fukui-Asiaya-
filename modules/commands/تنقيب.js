const fs   = require("fs");
const path = require("path");
const DATA = path.join(__dirname, "users.json");

module.exports.config = {
  name: "تنقيب",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "ليفاي",
  description: "ابدأ التنقيب واجمع الجواهر والفلوس",
  commandCategory: "العاب",
  usages: "تنقيب",
  cooldowns: 2
};

const DIG_MINUTES = 15;
const LINE = "────────";

function load() {
  if (!fs.existsSync(DATA)) fs.writeFileSync(DATA, "{}");
  return JSON.parse(fs.readFileSync(DATA));
}
function save(d) { fs.writeFileSync(DATA, JSON.stringify(d, null, 2)); }
function num(n)  { return Number(n).toLocaleString(); }

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID } = event;
  const data = load();

  if (!data[senderID]) {
    return api.sendMessage("❌ ما عندك حساب. اكتب /تسجيل أولاً.", threadID, messageID);
  }

  const user = data[senderID];
  user.cooldowns = user.cooldowns || {};

  const now    = Date.now();
  const until  = user.cooldowns.diggingUntil || 0;
  const active = user.cooldowns.isDigging && until > now;
  const ready  = user.cooldowns.isDigging && until <= now && until !== 0;

  if (active) {
    const rem    = until - now;
    const totSec = Math.floor(rem / 1000);
    const remMin = Math.floor(totSec / 60);
    const remSec = totSec % 60;
    return api.sendMessage(`⛏️ لسا بتتنقب...\n${LINE}\nباقي: ${remMin}د ${remSec}ث`, threadID, messageID);
  }

  if (ready) {
    const money   = user.cooldowns.digMoney   || 0;
    const diamond = user.cooldowns.digDiamond || 0;
    user.money   = (user.money   || 0) + money;
    user.diamond = (user.diamond || 0) + diamond;
    user.cooldowns.isDigging    = false;
    user.cooldowns.diggingUntil = 0;
    user.cooldowns.digMoney     = 0;
    user.cooldowns.digDiamond   = 0;
    data[senderID] = user;
    save(data);
    return api.sendMessage(
      `✅ اكتمل التنقيب!\n${LINE}\n+${num(money)} جنيه\n+${num(diamond)} جوهرة\n${LINE}\nرصيدك: ${num(user.money)} جنيه`,
      threadID, messageID
    );
  }

  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  user.cooldowns.isDigging    = true;
  user.cooldowns.diggingUntil = now + DIG_MINUTES * 60000;
  user.cooldowns.digMoney     = rand(5000, 10000);
  user.cooldowns.digDiamond   = rand(50, 150);
  data[senderID] = user;
  save(data);

  return api.sendMessage(
    `⛏️ بدأ التنقيب!\n${LINE}\nالمدة: ${DIG_MINUTES} دقيقة\nاكتب /تنقيب مرة ثانية لما ينتهي لتحصد الجوائز.`,
    threadID, messageID
  );
};
