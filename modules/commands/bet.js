module.exports.config = {
  name: "رهان",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "راهن بمبلغ واعرف اذا ربحت او خسرت",
  commandCategory: "اقتصاد",
  usages: "رهان [المبلغ]",
  usePrefix: true,
  cooldowns: 5
};

const WIN_LIST = [
  { emoji: "🎯", text: "أصبت الهدف!" },
  { emoji: "🎲", text: "الحظ حليفك!" },
  { emoji: "💥", text: "انفجرت الجائزة!" },
  { emoji: "⚡", text: "برق الحظ!" },
  { emoji: "🌟", text: "نجمة المحظوظين!" }
];

const LOSE_LIST = [
  { emoji: "💸", text: "طارت فلوسك!" },
  { emoji: "😭", text: "الحظ ما كان معك!" },
  { emoji: "🪦", text: "راحت عليك!" },
  { emoji: "🔥", text: "احترقت فلوسك!" },
  { emoji: "😤", text: "خسارة فادحة!" }
];

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;

  try {
    if (!args[0]) {
      return api.sendMessage(
`🎰 الرهان

الاستخدام: -رهان [المبلغ]
مثال: -رهان 500
اقل مبلغ: 50 جنيه`,
        threadID, messageID);
    }

    const bet = parseInt(args[0]);

    if (isNaN(bet) || bet <= 0) {
      return api.sendMessage("ادخل رقم صحيح.\nمثال: -رهان 500", threadID, messageID);
    }

    if (bet < 50) {
      return api.sendMessage("اقل مبلغ للرهان هو 50 جنيه.", threadID, messageID);
    }

    const userData = await Currencies.getData(senderID) || {};
    const balance  = Number(userData.money) || 0;

    if (balance <= 0) {
      return api.sendMessage("رصيدك فارغ! ليس لديك رصيد للرهان.", threadID, messageID);
    }

    if (bet > balance) {
      return api.sendMessage(
`رصيدك: ${balance.toLocaleString()} جنيه
رهانك: ${bet.toLocaleString()} جنيه
الرصيد لا يكفي.`,
        threadID, messageID);
    }

    let userName = "لاعب";
    try { userName = await Users.getNameUser(senderID) || "لاعب"; } catch(e) {}

    const won        = Math.random() < 0.5;
    const multiplier = parseFloat((1.5 + Math.random() * 1.5).toFixed(1));
    const prize      = Math.floor(bet * multiplier);

    if (won) {
      await Currencies.increaseMoney(senderID, prize);
      const newBal = balance + prize;
      const r      = WIN_LIST[Math.floor(Math.random() * WIN_LIST.length)];

      return api.sendMessage(
`${r.emoji} فزت!

${r.text}

اللاعب: ${userName}
الرهان: ${bet.toLocaleString()} جنيه
المضاعف: x${multiplier}
الجائزة: +${prize.toLocaleString()} جنيه
رصيدك: ${newBal.toLocaleString()} جنيه

ᎪᏆᎾ ᏴᎾᎢ`,
        threadID, messageID);

    } else {
      await Currencies.decreaseMoney(senderID, bet);
      const newBal = balance - bet;
      const r      = LOSE_LIST[Math.floor(Math.random() * LOSE_LIST.length)];

      return api.sendMessage(
`${r.emoji} خسرت!

${r.text}

اللاعب: ${userName}
الرهان: ${bet.toLocaleString()} جنيه
الخسارة: -${bet.toLocaleString()} جنيه
رصيدك: ${newBal.toLocaleString()} جنيه

ᎪᏆᎾ ᏴᎾᎢ`,
        threadID, messageID);
    }

  } catch (err) {
    console.error("[رهان]", err.message);
    return api.sendMessage("حدث خطأ في الرهان: " + err.message, threadID, messageID);
  }
};
