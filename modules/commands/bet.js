module.exports.config = {
  name: "رهان",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "راهن بمبلغ وأعرف إذا ربحت أو خسرت",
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
 ╰─▫ أدخل رقماً صحيحاً
 ╰─▫ مثال: -رهان 500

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

    // جلب البيانات مع معالجة null
    const userData = await Currencies.getData(senderID) || {};
    const balance = Number(userData.money) || 0;

    // لو الرصيد صفر أو أقل من الرهان
    if (balance <= 0) {
      return api.sendMessage(
`╭────────────────╮
  ⎔  رصيد فارغ 💸
╰────────────────╯
 ╰─▫ رصيدك: 0$
 ╰─▫ ليس لديك رصيد للرهان

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
    }

    if (bet > balance) {
      return api.sendMessage(
`╭────────────────╮
  ⎔  رصيد غير كافٍ 💸
╰────────────────╯
 ├─▫ رصيدك  : 💵 ${balance.toLocaleString()}$
 ╰─▫ راهنت  : 💸 ${bet.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
    }

    // اسم اللاعب
    let userName = "لاعب";
    try { userName = await Users.getNameUser(senderID) || "لاعب"; } catch(e) {}

    // نتيجة عشوائية 50/50
    const won = Math.random() < 0.5;
    const multiplier = parseFloat((1.5 + Math.random() * 1.5).toFixed(1));
    const prize = Math.floor(bet * multiplier);

    if (won) {
      await Currencies.increaseMoney(senderID, prize);
      const newBal = balance + prize;
      const r = WIN_LIST[Math.floor(Math.random() * WIN_LIST.length)];

      return api.sendMessage(
`╭────────────────╮
  ⎔  فزت! ${r.emoji}
╰────────────────╯

 ${r.emoji} ${r.text}

 ⊞ ◜ نتيجة الرهان ◞
 ├─▫ اللاعب  : ${userName}
 ├─▫ الرهان  : 💵 ${bet.toLocaleString()}$
 ├─▫ المضاعف : ×${multiplier}
 ├─▫ الجائزة : 💰 +${prize.toLocaleString()}$
 ╰─▫ رصيدك   : 🏦 ${newBal.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);

    } else {
      await Currencies.decreaseMoney(senderID, bet);
      const newBal = balance - bet;
      const r = LOSE_LIST[Math.floor(Math.random() * LOSE_LIST.length)];

      return api.sendMessage(
`╭────────────────╮
  ⎔  خسرت! ${r.emoji}
╰────────────────╯

 ${r.emoji} ${r.text}

 ⊞ ◜ نتيجة الرهان ◞
 ├─▫ اللاعب  : ${userName}
 ├─▫ الرهان  : 💵 ${bet.toLocaleString()}$
 ├─▫ الخسارة : 📉 -${bet.toLocaleString()}$
 ╰─▫ رصيدك   : 🏦 ${newBal.toLocaleString()}$

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
    }

  } catch (err) {
    console.error("[رهان]", err.message);
    return api.sendMessage(
`╭────────────────╮
  ⎔  خطأ في الرهان ❌
╰────────────────╯
 ╰─▫ ${err.message}

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }
};
