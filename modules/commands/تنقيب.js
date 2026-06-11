const fs   = require("fs");
const path = require("path");

const REG_PATH  = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const COOL_PATH = path.join(__dirname, '..', '..', 'data', 'cooldowns.json');
const ITEM_PATH = path.join(__dirname, '..', '..', 'data', 'items.json');

module.exports.config = {
  name: "تنقيب",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "ليفاي",
  description: "ابدأ التنقيب واجمع الجواهر والفلوس",
  commandCategory: "العاب",
  usages: "تنقيب",
  cooldowns: 2
};

const DIG_MINUTES = 15;
const LINE = "────────";

function loadJson(p) {
  try {
    if (!fs.existsSync(p)) return {};
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch { return {}; }
}
function saveJson(p, d) {
  try {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(d, null, 2));
  } catch {}
}
function num(n) { return Number(n).toLocaleString(); }

module.exports.run = async function ({ api, event, Currencies }) {
  const { threadID, messageID, senderID } = event;

  // ── التحقق من التسجيل ──
  const reg = loadJson(REG_PATH);
  if (!reg[senderID]) {
    return api.sendMessage("❌ ما عندك حساب.\nاكتب /تسجيل [اسمك] أولاً.", threadID, messageID);
  }

  const cool  = loadJson(COOL_PATH);
  const items = loadJson(ITEM_PATH);
  const now   = Date.now();

  const dig      = cool[senderID]?.digging || {};
  const until    = dig.until || 0;
  const isActive = dig.active && until > now;
  const isReady  = dig.active && until <= now && until !== 0;

  // ── تنقيب جاهز للحصاد ──
  if (isReady) {
    const money   = dig.money   || 0;
    const diamond = dig.diamond || 0;

    await Currencies.increaseMoney(senderID, money);
    items[senderID] = items[senderID] || {};
    items[senderID].diamond = (items[senderID].diamond || 0) + diamond;

    cool[senderID].digging = { active: false, until: 0, money: 0, diamond: 0 };
    saveJson(COOL_PATH, cool);
    saveJson(ITEM_PATH, items);

    const currData = await Currencies.getData(senderID);
    return api.sendMessage(
      `✅ اكتمل التنقيب!\n${LINE}\n+${num(money)} جنيه\n+${num(diamond)} جوهرة\n${LINE}\nرصيدك الكلي: ${num(currData.money)} جنيه\nجواهرك: ${num(items[senderID].diamond)}`,
      threadID, messageID
    );
  }

  // ── لسا بيتنقب ──
  if (isActive) {
    const rem    = until - now;
    const remMin = Math.floor(rem / 60000);
    const remSec = Math.floor((rem % 60000) / 1000);
    return api.sendMessage(`⛏️ لسا بتتنقب...\n${LINE}\nباقي: ${remMin}د ${remSec}ث`, threadID, messageID);
  }

  // ── بدء تنقيب جديد ──
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  cool[senderID] = cool[senderID] || {};
  cool[senderID].digging = {
    active  : true,
    until   : now + DIG_MINUTES * 60000,
    money   : rand(5000, 10000),
    diamond : rand(50, 150)
  };
  saveJson(COOL_PATH, cool);

  return api.sendMessage(
    `⛏️ بدأ التنقيب!\n${LINE}\nالمدة: ${DIG_MINUTES} دقيقة\naكتب /تنقيب مرة ثانية لما ينتهي لتحصد الجوائز.`,
    threadID, messageID
  );
};
