module.exports.config = {
  name: "رهان",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "راهن بمبلغ وأعرف إذا ربحت أو خسرت",
  commandCategory: "اقتصاد",
  usages: "رهان [المبلغ]",
  usePrefix: true,
  cooldowns: 5
};

const OUTCOMES = [
  { emoji: "🎯", text: "أصبت الهدف!" },
  { emoji: "🎲", text: "الحظ حليفك!" },
  { emoji: "💥", text: "انفجرت الجائزة!" },
  { emoji: "⚡", text: "برق الحظ!" },
  { emoji: "🌟", text: "نجمة المحظوظين!" }
];

const LOSE_OUTCOMES = [
  { emoji: "💸", text: "طارت فلوسك!" },
  { emoji: "😭", text: "الحظ ما كان معك!" },
  { emoji: "🪦", text: "راحت عليك!" },
  { emoji: "🔥", text: "احترقت فلوسك!" },
  { emoji: "😤", text: "خسارة فادحة!" }
];

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const { getData, increaseMoney, decreaseMoney } = Currencies;

  if (!args[0]) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  الرهان 🎰
╰────────────────╯

 ⊞ ◜ طريقة الاستخدام ◞
 ├─▫ -رهان [المبلغ]
 ├─▫ مثال: -رهان 500
 ╰─▫ أقل مبلغ: 50$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  const bet = parseInt(args[0]);

  if (isNaN(bet) || bet <= 0) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  خطأ ❌
╰────────────────╯
 ╰─▫ أدخل مبلغاً صحيحاً

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  if (bet < 50) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  مبلغ قليل ⚠️
╰────────────────╯
 ╰─▫ أقل مبلغ للرهان هو 50$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  const userData = await getData(senderID);
  const balance  = userData.money || 0;

  if (bet > balance) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  رصيد غير كافٍ 💸
╰────────────────╯
 ├─▫ الرصيد الحالي : ${balance.toLocaleString()}$
 ╰─▫ راهنت بـ      : ${bet.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  const userName = await Users.getNameUser(senderID);

  // تحديد النتيجة — 50% فوز، 50% خسارة
  const won = Math.random() < 0.5;

  // مضاعف عشوائي بين x1.5 و x3
  const multiplier = parseFloat((1.5 + Math.random() * 1.5).toFixed(1));
  const prize = Math.floor(bet * multiplier);

  let msg = "";

  if (won) {
    await increaseMoney(senderID, prize);
    const newBalance = balance + prize;
    const outcome = OUTCOMES[Math.floor(Math.random() * OUTCOMES.length)];

    msg =
`╭────────────────╮
  ⎔  فزت! ${outcome.emoji}
╰────────────────╯

 ${outcome.emoji} ${outcome.text}

 ⊞ ◜ نتيجة الرهان ◞
 ├─▫ اللاعب    : ${userName}
 ├─▫ الرهان    : 💵 ${bet.toLocaleString()}$
 ├─▫ المضاعف   : ×${multiplier}
 ├─▫ الجائزة   : 💰 +${prize.toLocaleString()}$
 ╰─▫ الرصيد    : 🏦 ${newBalance.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;
  } else {
    await decreaseMoney(senderID, bet);
    const newBalance = balance - bet;
    const outcome = LOSE_OUTCOMES[Math.floor(Math.random() * LOSE_OUTCOMES.length)];

    msg =
`╭────────────────╮
  ⎔  خسرت! ${outcome.emoji}
╰────────────────╯

 ${outcome.emoji} ${outcome.text}

 ⊞ ◜ نتيجة الرهان ◞
 ├─▫ اللاعب    : ${userName}
 ├─▫ الرهان    : 💵 ${bet.toLocaleString()}$
 ├─▫ الخسارة   : 📉 -${bet.toLocaleString()}$
 ╰─▫ الرصيد    : 🏦 ${newBalance.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;
  }

  return api.sendMessage(msg, threadID, messageID);
};
