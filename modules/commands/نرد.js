module.exports.config = {
  name: "نرد",
  aliases: ["dice", "رمي"],
  version: "1.0.5",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "لعبة النرد - اختر رقم وراهن",
  commandCategory: "العاب",
  usages: "[رقم من 1 إلى 6] [مبلغ الرهان]",
  cooldowns: 5
};

const loseRoasts = [
  "خسرت! ارمِ مرة ثانية 🪿",
  "رصيدك طار مع البط 🦆",
  "النرد جلد جيبك! ارمِ مرة أخرى 🪿",
  "حظك اليوم تحت الصفر 🦆",
  "خسارة أسطورية! واصل حتى تفلس 🪿"
];

const winRoasts = [
  "أسطورة! الجيوب امتلأت 🪿",
  "ضربة معلم! نهبت البنك 🦆",
  "محظوظ لدرجة مرعبة! 🪿",
  "كاش طازج في المحفظة 🦆",
  "فوز كاسح! 🪿"
];

module.exports.run = async function({ api, event, args, Currencies }) {
  const { threadID, messageID, senderID } = event;

  const userChoice = parseInt(args[0]);
  const betAmount  = parseInt(args[1]);

  if (isNaN(userChoice) || userChoice < 1 || userChoice > 6)
    return api.sendMessage("اكتب رقم النرد من 1 إلى 6 ومبلغ الرهان.\nمثال: نرد 3 500", threadID, messageID);

  if (isNaN(betAmount) || betAmount <= 0)
    return api.sendMessage("اكتب مبلغ الرهان بشكل صحيح.\nمثال: نرد 3 500", threadID, messageID);

  const userData       = await Currencies.getData(senderID);
  const currentBalance = userData?.money || 0;

  if (currentBalance < betAmount)
    return api.sendMessage(`رصيدك ${currentBalance.toLocaleString()} جنيه - لا يكفي للرهان.`, threadID, messageID);

  const diceResult      = Math.floor(Math.random() * 6) + 1;
  const randomLoseRoast = loseRoasts[Math.floor(Math.random() * loseRoasts.length)];
  const randomWinRoast  = winRoasts[Math.floor(Math.random() * winRoasts.length)];

  if (userChoice === diceResult) {
    const multiplier = Math.random() < 0.5 ? 2 : 3;
    const winAmount  = betAmount * multiplier;

    await Currencies.increaseMoney(senderID, winAmount);
    const newData    = await Currencies.getData(senderID);
    const newBalance = newData?.money || 0;

    return api.sendMessage(
`🎲 النرد

اختيارك: ${userChoice}
نتيجة النرد: ${diceResult}

فزت! (مضاعفة x${multiplier})
الارباح: +${winAmount.toLocaleString()} جنيه
رصيدك: ${newBalance.toLocaleString()} جنيه

${randomWinRoast}

ᎪᏆᎾ ᏴᎾᎢ`,
      threadID, messageID
    );
  }

  await Currencies.decreaseMoney(senderID, betAmount);
  const newData2   = await Currencies.getData(senderID);
  const newBalance = newData2?.money || 0;

  return api.sendMessage(
`🎲 النرد

اختيارك: ${userChoice}
نتيجة النرد: ${diceResult}

خسرت!
الخسارة: -${betAmount.toLocaleString()} جنيه
رصيدك: ${newBalance.toLocaleString()} جنيه

${randomLoseRoast}

ᎪᏆᎾ ᏴᎾᎢ`,
    threadID, messageID
  );
};
