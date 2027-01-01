const fs = require("fs-extra");

module.exports.config = {
  name: "قنبلة",
  version: "2.5.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "لعبة تفكيك القنبلة بالاسلاك",
  commandCategory: "الالعاب",
  usages: "قنبلة",
  cooldowns: 5
};

if (!global.bombGame) global.bombGame = new Map();

module.exports.handleReply = async function ({ api, event, handleReply, Currencies }) {
  const { threadID, messageID, senderID, body } = event;
  if (handleReply.author != senderID) return;

  let game = global.bombGame.get(senderID);
  if (!game) return;

  const input = body.trim().toLowerCase();

  if (handleReply.step === "continue_choice") {
    if (input === "متابعة") {
      return startRound(api, threadID, senderID, messageID, game);
    } else {
      global.bombGame.delete(senderID);
      return api.sendMessage("تم انهاء العملية.", threadID, messageID);
    }
  }

  if (!game.wires.includes(input)) {
    return api.sendMessage(`اللون "${input}" غير موجود في القنبلة!`, threadID, messageID);
  }

  if (input === game.correctWire) {
    game.wires = game.wires.filter(w => w !== input);

    if (game.wires.length <= 3) {
      await Currencies.increaseMoney(senderID, 200);
      global.bombGame.delete(senderID);
      return api.sendMessage("مبروك! فككت الشيفرة بامان!\n+200 جنيه جائزة.", threadID, messageID);
    }

    await Currencies.increaseMoney(senderID, 100);
    const msg = `سلك صحيح! نجوت هذه المرة.\n+100 جنيه\n\nهل تريد المتابعة؟ اكتب: متابعة`;

    api.sendMessage(msg, threadID, (err, info) => {
      global.client.handleReply.push({
        name: "قنبلة",
        messageID: info.messageID,
        author: senderID,
        step: "continue_choice"
      });
    }, messageID);

  } else {
    await Currencies.decreaseMoney(senderID, 50);
    global.bombGame.delete(senderID);
    return api.sendMessage(`بووووم! 💥\nقطعت السلك الخطأ (${input}) وانفجرت القنبلة!\n-50 جنيه`, threadID, messageID);
  }
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID } = event;
  const initialWires = ["أحمر", "أخضر", "أزرق", "أصفر", "أسود", "أبيض", "بنفسجي"];

  const game = {
    wires: [...initialWires],
    correctWire: ""
  };

  global.bombGame.set(senderID, game);
  return startRound(api, threadID, senderID, messageID, game);
};

async function startRound(api, threadID, senderID, messageID, game) {
  game.correctWire = game.wires[Math.floor(Math.random() * game.wires.length)];

  const wireIcons = {
    "أحمر": "🔴", "أخضر": "🟢", "أزرق": "🔵", "أصفر": "🟡",
    "أسود": "⚫", "أبيض": "⚪", "بنفسجي": "🟣"
  };

  const list = game.wires.map(w => `${wireIcons[w] || "🔘"} ${w}`).join("\n");
  const msg  = `💣 تفكيك القنبلة\n\n${list}\n\nاحذر! ارسل اسم اللون لقطعه.\n\nᎪᏆᎾ ᏴᎾᎢ`;

  return api.sendMessage(msg, threadID, (err, info) => {
    global.client.handleReply.push({
      name: "قنبلة",
      messageID: info.messageID,
      author: senderID,
      step: "cutting"
    });
  }, messageID);
}
