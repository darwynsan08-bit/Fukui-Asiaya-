const fs   = require("fs");
const path = require("path");

const REG_PATH  = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const COOL_PATH = path.join(__dirname, '..', '..', 'data', 'cooldowns.json');
const ITEM_PATH = path.join(__dirname, '..', '..', 'data', 'items.json');

module.exports.config = {
  name: "تنقيب",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "ابدأ التنقيب واجمع الجواهر والفلوس",
  commandCategory: "العاب",
  usages: "تنقيب",
  cooldowns: 2
};

const DIG_MINUTES = 15;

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

module.exports.run = async function ({ api, event, Currencies }) {
  const { threadID, messageID, senderID } = event;

  const reg = loadJson(REG_PATH);
  if (!reg[senderID])
    return api.sendMessage("ما عندك حساب. اكتب /تسجيل [اسمك] أولاً.", threadID, messageID);

  const cool  = loadJson(COOL_PATH);
  const items = loadJson(ITEM_PATH);
  const now   = Date.now();

  const dig      = cool[senderID]?.digging || {};
  const until    = dig.until || 0;
  const isActive = dig.active && until > now;
  const isReady  = dig.active && until <= now && until !== 0;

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
`⛏️ اكتمل التنقيب!

+${money.toLocaleString()} جنيه
+${diamond.toLocaleString()} جوهرة

رصيدك: ${currData.money.toLocaleString()} جنيه
جواهرك: ${items[senderID].diamond.toLocaleString()}

ᎪᏆᎾ ᏴᎾᎢ`,
      threadID, messageID
    );
  }

  if (isActive) {
    const rem    = until - now;
    const remMin = Math.floor(rem / 60000);
    const remSec = Math.floor((rem % 60000) / 1000);
    return api.sendMessage(`⛏️ لسا بتتنقب...\nباقي: ${remMin} دقيقة ${remSec} ثانية`, threadID, messageID);
  }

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
`⛏️ بدأ التنقيب!

المدة: ${DIG_MINUTES} دقيقة
اكتب /تنقيب مرة ثانية لما ينتهي لتحصد الجوائز.

ᎪᏆᎾ ᏴᎾᎢ`,
    threadID, messageID
  );
};
