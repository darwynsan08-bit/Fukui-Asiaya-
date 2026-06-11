const fs   = require("fs");
const path = require("path");

const REG_PATH  = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const COOL_PATH = path.join(__dirname, '..', '..', 'data', 'cooldowns.json');

module.exports.config = {
  name: "عمل",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "ليفاي",
  description: "اشتغل واكسب فلوس كل 20 دقيقة",
  commandCategory: "العاب",
  usages: "عمل",
  cooldowns: 2
};

const COOLDOWN_MS = 20 * 60 * 1000;
const LINE = "────────";

const JOBS = [
  { name: "دكتور", scenarios: [
    { chance: 15,  type: "loss", min: 500,   max: 2000,  msg: "نسيت المقص جوا بطن المريض، دفعت تعويض" },
    { chance: 70,  type: "win",  min: 1500,  max: 4000,  msg: "نجحت في عملية الزائدة وأخذت" },
    { chance: 100, type: "win",  min: 5000,  max: 15000, msg: "أنقذت مليونير وأعطاك بقشيش" }
  ]},
  { name: "طباخ", scenarios: [
    { chance: 20,  type: "loss", min: 200,  max: 800,  msg: "حرقت الأكل والزبائن هربوا، الخسارة" },
    { chance: 80,  type: "win",  min: 1000, max: 3000, msg: "الملاح كان ولع، كسبت" },
    { chance: 100, type: "win",  min: 3500, max: 6000, msg: "فندق 5 نجوم طلبك، كسبت" }
  ]},
  { name: "هكر", scenarios: [
    { chance: 30,  type: "loss", min: 2000, max: 5000,  msg: "كفشوك وأنت تهكر البنك، دفعت كفالة" },
    { chance: 60,  type: "win",  min: 1000, max: 3000,  msg: "صلحت لابتوب الجيران وادوك" },
    { chance: 100, type: "win",  min: 8000, max: 20000, msg: "لقيت ثغرة في فيسبوك وادوك مكافأة" }
  ]},
  { name: "تاجر", scenarios: [
    { chance: 25,  type: "loss", min: 1000, max: 3000,  msg: "بضاعة مضروبة ما بعتها، خسرت" },
    { chance: 75,  type: "win",  min: 2000, max: 5000,  msg: "السوق كان حامي، ربحت" },
    { chance: 100, type: "win",  min: 10000, max: 30000, msg: "صفقة العمر، ربحت" }
  ]},
  { name: "يوتيوبر", scenarios: [
    { chance: 30,  type: "loss", min: 1000, max: 2000,  msg: "مخالفة حقوق طبع، خسرت" },
    { chance: 100, type: "win",  min: 4000, max: 12000, msg: "فيديو ترند وجاتك إعلانات، كسبت" }
  ]},
  { name: "فنان", scenarios: [
    { chance: 40,  type: "loss", min: 500, max: 1500, msg: "الجمهور رماك بالطماطم، خسرت" },
    { chance: 100, type: "win",  min: 3000, max: 9000, msg: "الحفلة كانت ولع، كسبت" }
  ]}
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
function num(n) { return Number(n).toLocaleString(); }
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}د ${s % 60}ث`;
}

module.exports.run = async function ({ api, event, Currencies }) {
  const { threadID, messageID, senderID } = event;

  // ── التحقق من التسجيل ──
  const reg = loadJson(REG_PATH);
  if (!reg[senderID]) {
    return api.sendMessage("❌ ما عندك حساب.\nاكتب /تسجيل [اسمك] أولاً.", threadID, messageID);
  }

  const cool    = loadJson(COOL_PATH);
  const now     = Date.now();
  const lastJob = cool[senderID]?.job || 0;
  const elapsed = now - lastJob;

  if (elapsed < COOLDOWN_MS) {
    return api.sendMessage(
      `⏳ شيل راحة، باقي: ${formatTime(COOLDOWN_MS - elapsed)}`,
      threadID, messageID
    );
  }

  const job      = JOBS[Math.floor(Math.random() * JOBS.length)];
  const luck     = Math.floor(Math.random() * 100) + 1;
  const scenario = job.scenarios.find(s => luck <= s.chance) || job.scenarios[job.scenarios.length - 1];
  let   amount   = rand(scenario.min, scenario.max);

  let resultLine;
  if (scenario.type === "loss") {
    const currData = await Currencies.getData(senderID);
    const balance  = currData.money || 0;
    if (amount > balance) amount = balance;
    if (amount > 0) await Currencies.decreaseMoney(senderID, amount);
    resultLine = `${scenario.msg}: -${num(amount)} جنيه`;
  } else {
    await Currencies.increaseMoney(senderID, amount);
    resultLine = `${scenario.msg}: +${num(amount)} جنيه`;
  }

  cool[senderID] = cool[senderID] || {};
  cool[senderID].job = now;
  saveJson(COOL_PATH, cool);

  const updatedData = await Currencies.getData(senderID);
  return api.sendMessage(
    `▫ اشتغلت ك${job.name}\n${LINE}\n${resultLine}\n${LINE}\nرصيدك الكلي: ${num(updatedData.money)} جنيه`,
    threadID, messageID
  );
};
