module.exports.config = {
  name: "صيد",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "داروين",
  description: "لعبة صيد الزومبي - اصطد واربح!",
  commandCategory: "الألعاب",
  usages: "صيد",
  cooldowns: 10,
  hidden: false
};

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
  "أوف! كنت أتمشى بسلام وجاء يصيدني 😤",
  "حياتي انتهت بسبب شبكة صيد 😭",
  "كنت أبحث عن دماغ للأكل.. بس ما لقيت! 🧠",
  "خسرت رهاني مع الزومبي الثاني 😢",
  "الصياد هذا لا يرحم! ظلمني والله 😠",
  "كنت أخطط أهاجم القرية الليلة.. خططي راحت!",
  "حتى الزومبي له حقوق! هذا ظلم 😤",
  "أخوي الزومبي الكبير راح يثأر لي 👊",
  "يا ساتر! من زمان ما حد صادني 😱",
  "أنا مو ذنبي، الضباب كان كثيف الليلة 🌫️",
  "استسلمت بدون مقاومة، أنا زومبي سلمي ☮️",
  "ما توقعت الصياد يكون سريع جداً!",
  "دماغي فارغ أصلاً، ليش تصيدني؟ 😅",
  "آخر أمنيتي.. دماغ طازجة 🧠💔",
];

const failMessages = [
  { title: "[ 🌊 السمكة هربت ]",   msg: "رميت الشبكة بس ما اصطدت شي!\nالزومبي كانوا أذكى منك اليوم 😅" },
  { title: "[ 💨 الشبكة طارت ]",   msg: "الريح اخذت الشبكة وطارت!\nحاول مرة ثانية 🌬️" },
  { title: "[ 😴 نمت في الصيد ]",  msg: "نمت وانت صايد والزومبي هربوا كلهم!\nصحّ النوم 😂" },
  { title: "[ 🏃 الزومبي أسرع ]",  msg: "الزومبي شافك من بعيد وهرب!\nسرعته فاقت توقعاتك 😤" },
  { title: "[ 🌫️ ما شفت شي ]",    msg: "الضباب كان كثيف جداً!\nما قدرت تشوف أي زومبي 🌫️" },
  { title: "[ 💔 الشبكة اتقطعت ]", msg: "الشبكة اتقطعت قبل ما تصيد!\nاشتري شبكة جديدة 😭" },
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID } = event;

  if (Math.random() < 0.25) {
    const fail = failMessages[Math.floor(Math.random() * failMessages.length)];
    return api.sendMessage(
`╔══════════════════════╗
║    🎣  صيد الزومبي   ║
╚══════════════════════╝

${fail.title}

${fail.msg}

━━━━━━━━━━━━━━━━━━━━━━`,
      threadID, messageID
    );
  }

  const zombie = zombies[Math.floor(Math.random() * zombies.length)];
  const count  = rand(zombie.minCount, zombie.maxCount);
  const cash   = rand(zombie.minCash, zombie.maxCash) * count;
  const quote  = zombieQuotes[Math.floor(Math.random() * zombieQuotes.length)];

  return api.sendMessage(
`╔══════════════════════╗
║    🎣  صيد الزومبي   ║
╚══════════════════════╝

${zombie.emoji} تم الصيد!

اصطدت ${count} من ${zombie.name}
💬 "${quote}"

💰 الربح: ${cash.toLocaleString()} جنيه

━━━━━━━━━━━━━━━━━━━━━━`,
    threadID, messageID
  );
};
