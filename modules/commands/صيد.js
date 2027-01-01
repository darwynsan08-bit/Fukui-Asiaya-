const fs   = require("fs");
const path = require("path");

const REG_PATH  = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const COOL_PATH = path.join(__dirname, '..', '..', 'data', 'cooldowns.json');

module.exports.config = {
  name: "صيد",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "لعبة صيد الزومبي - اصطد واربح!",
  commandCategory: "الالعاب",
  usages: "صيد",
  cooldowns: 10,
  hidden: false
};

const COOLDOWN_MS = 5 * 60 * 1000;

const zombies = [
  { name: "الزومبي السمين",   emoji: "🧟",  minCount: 1, maxCount: 6, minCash: 200,  maxCash: 500  },
  { name: "الزومبي الضخم",    emoji: "🧟‍♂️", minCount: 1, maxCount: 5, minCash: 300,  maxCash: 700  },
  { name: "الزومبي المتعفن",  emoji: "💀",  minCount: 1, maxCount: 6, minCash: 150,  maxCash: 450  },
  { name: "الزومبي المتحول",  emoji: "🧟‍♀️", minCount: 1, maxCount: 4, minCash: 400,  maxCash: 800  },
  { name: "الزومبي العملاق",  emoji: "👾",  minCount: 1, maxCount: 3, minCash: 600,  maxCash: 1200 },
  { name: "الزومبي الطفل",    emoji: "👶",  minCount: 2, maxCount: 6, minCash: 100,  maxCash: 350  },
  { name: "الزومبي السريع",   emoji: "💨",  minCount: 1, maxCount: 5, minCash: 350,  maxCash: 750  },
  { name: "الزومبي الذكي",    emoji: "🧠",  minCount: 1, maxCount: 4, minCash: 500,  maxCash: 1000 },
  { name: "الزومبي المتحجر",  emoji: "🪨",  minCount: 1, maxCount: 3, minCash: 700,  maxCash: 1500 },
  { name: "زومبي ملك الظلام", emoji: "👑",  minCount: 1, maxCount: 2, minCash: 1000, maxCash: 2500 },
];

const zombieQuotes = [
  "لم آكل بشراً منذ خمس دقائق.. أنا جائع!",
  "أوف! كنت أتمشى بسلام وجاء يصيدني",
  "حياتي انتهت بسبب شبكة صيد",
  "كنت أبحث عن دماغ للأكل.. بس ما لقيت!",
  "خسرت رهاني مع الزومبي الثاني",
  "الصياد هذا لا يرحم!",
  "كنت أخطط أهاجم القرية الليلة.. خططي راحت!",
  "حتى الزومبي له حقوق! هذا ظلم",
  "أخوي الزومبي الكبير راح يثأر لي",
  "من زمان ما حد صادني",
  "أنا مو ذنبي، الضباب كان كثيف الليلة",
  "استسلمت بدون مقاومة، أنا زومبي سلمي",
  "ما توقعت الصياد يكون سريع جداً!",
  "دماغي فارغ أصلاً، ليش تصيدني؟",
  "آخر أمنيتي.. دماغ طازجة",
];

const failMessages = [
  "رميت الشبكة بس ما اصطدت شي! الزومبي كانوا أذكى منك 😅",
  "الريح اخذت الشبكة وطارت! حاول مرة ثانية 🌬️",
  "نمت وانت صايد والزومبي هربوا كلهم! 😂",
  "الزومبي شافك من بعيد وهرب! 😤",
  "الضباب كان كثيف جداً! ما قدرت تشوف أي زومبي 🌫️",
  "الشبكة اتقطعت قبل ما تصيد! 😭",
];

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
function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)} دقيقة ${s % 60} ثانية`;
}
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports.run = async function ({ api, event, Currencies }) {
  const { threadID, messageID, senderID } = event;

  const reg = loadJson(REG_PATH);
  if (!reg[senderID])
    return api.sendMessage("ما عندك حساب. اكتب /تسجيل [اسمك] أولاً.", threadID, messageID);

  const cool     = loadJson(COOL_PATH);
  const now      = Date.now();
  const lastHunt = cool[senderID]?.hunt || 0;
  const elapsed  = now - lastHunt;

  if (elapsed < COOLDOWN_MS) {
    return api.sendMessage(`⏳ استنى شوية، باقي: ${formatTime(COOLDOWN_MS - elapsed)}`, threadID, messageID);
  }

  cool[senderID] = cool[senderID] || {};
  cool[senderID].hunt = now;
  saveJson(COOL_PATH, cool);

  if (Math.random() < 0.25) {
    const fail = failMessages[Math.floor(Math.random() * failMessages.length)];
    return api.sendMessage(`🎣 صيد الزومبي\n\n${fail}`, threadID, messageID);
  }

  const zombie = zombies[Math.floor(Math.random() * zombies.length)];
  const count  = rand(zombie.minCount, zombie.maxCount);
  const cash   = rand(zombie.minCash, zombie.maxCash) * count;
  const quote  = zombieQuotes[Math.floor(Math.random() * zombieQuotes.length)];

  await Currencies.increaseMoney(senderID, cash);
  const currData = await Currencies.getData(senderID);

  return api.sendMessage(
`🎣 صيد الزومبي

${zombie.emoji} اصطدت ${count} من ${zombie.name}
"${quote}"

الربح: +${cash.toLocaleString()} جنيه
رصيدك: ${currData.money.toLocaleString()} جنيه

ᎪᏆᎾ ᏴᎾᎢ`,
    threadID, messageID
  );
};
