module.exports.config = {
  name: "اكس_او",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "lwsyw",
  description: "لعبة اكس او - العب ضد شخص آخر أو ضد البوت",
  commandCategory: "الألعاب",
  usages: "اكس [@شخص أو بوت]",
  cooldowns: 5
};

const EMPTY = "⬜";
const X     = "❌";
const O     = "⭕";

const activeGames = new Map();

function buildBoard(cells) {
  const nums = ["1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣","9️⃣"];
  return [0,3,6].map(r =>
    [0,1,2].map(c => cells[r+c] || nums[r+c]).join("")
  ).join("\n");
}

function checkWinner(cells) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a,b,c] of lines) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c])
      return cells[a];
  }
  return null;
}

function botMove(cells) {
  const empty = cells.map((v,i) => v ? null : i).filter(i => i !== null);
  for (const i of empty) {
    const t = [...cells]; t[i] = O;
    if (checkWinner(t) === O) return i;
  }
  for (const i of empty) {
    const t = [...cells]; t[i] = X;
    if (checkWinner(t) === X) return i;
  }
  if (empty.includes(4)) return 4;
  for (const i of [0,2,6,8]) { if (empty.includes(i)) return i; }
  return empty[0];
}

function buildMsg(game, extra = "") {
  const board = buildBoard(game.cells);
  const turnName = game.turn === X
    ? game.p1Name
    : (game.vsBot ? "البوت 🤖" : game.p2Name);

  return (
`╔══════════════════════╗
║    ❌  اكس  او  ⭕    ║
╚══════════════════════╝

${board}

━━━━━━━━━━━━━━━━━━━━━━
${extra || `🎮 دور: ${turnName} (${game.turn})`}
━━━━━━━━━━━━━━━━━━━━━━
✏️ ارسل رقم من 1 إلى 9`
  );
}

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  if (activeGames.has(threadID)) {
    return api.sendMessage(
      "⚠️ في لعبة شغّالة بالفعل!\nاكتب إلغاء للإلغاء، أو ارسل رقمك.",
      threadID, messageID
    );
  }

  const userInfo = await api.getUserInfo(senderID);
  const p1Name   = userInfo[senderID]?.name || "اللاعب 1";

  const vsBot = !args[0] || args[0].toLowerCase() === "بوت";

  if (vsBot) {
    const game = {
      cells : new Array(9).fill(null),
      turn  : X,
      p1    : senderID,
      p1Name,
      vsBot : true,
    };
    activeGames.set(threadID, game);

    return api.sendMessage(
      buildMsg(game, `🎮 ${p1Name} (❌) ضد البوت 🤖 (⭕)\nدورك! ارسل رقم.`),
      threadID,
      (err, info) => {
        if (!err) global.client.handleReply.push({
          name: "اكس_او", author: senderID,
          messageID: info.messageID, threadID,
          type: "xo_move"
        });
      },
      messageID
    );
  }

  const p2 = Object.keys(event.mentions || {})[0];
  if (!p2) {
    return api.sendMessage(
      "📌 الاستخدام:\n• /اكس_او (ضد البوت)\n• /اكس_او @شخص (ضد لاعب)",
      threadID, messageID
    );
  }
  if (p2 === senderID) {
    return api.sendMessage("❌ ما تقدر تلعب ضد نفسك!", threadID, messageID);
  }

  const p2Info = await api.getUserInfo(p2);
  const p2Name = p2Info[p2]?.name || "اللاعب 2";

  const game = {
    cells : new Array(9).fill(null),
    turn  : X,
    p1    : senderID,
    p2,
    p1Name,
    p2Name,
    vsBot : false,
  };
  activeGames.set(threadID, game);

  return api.sendMessage(
    buildMsg(game, `🎮 ${p1Name} (❌) ضد ${p2Name} (⭕)\nدور ${p1Name}! ارسل رقم.`),
    threadID,
    (err, info) => {
      if (!err) global.client.handleReply.push({
        name: "اكس_او", author: senderID,
        messageID: info.messageID, threadID,
        type: "xo_move"
      });
    },
    messageID
  );
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  const { threadID, messageID, senderID, body } = event;
  const game = activeGames.get(threadID);

  if (!game) return;

  if (body.trim() === "إلغاء" || body.trim() === "الغاء") {
    activeGames.delete(threadID);
    return api.sendMessage("🚫 تم إلغاء اللعبة.", threadID, messageID);
  }

  const isP1 = String(senderID) === String(game.p1);
  const isP2 = !game.vsBot && String(senderID) === String(game.p2);

  if (!isP1 && !isP2) {
    return api.sendMessage("⛔ هذه اللعبة مش ليك!", threadID, messageID);
  }

  const expectedSymbol = isP1 ? X : O;
  if (game.turn !== expectedSymbol) {
    return api.sendMessage(
      `⏳ مش دورك! دور ${game.turn === X ? game.p1Name : (game.vsBot ? "البوت" : game.p2Name)}`,
      threadID, messageID
    );
  }

  const num = parseInt(body.trim());
  if (isNaN(num) || num < 1 || num > 9) {
    return api.sendMessage("⚠️ ارسل رقم من 1 إلى 9", threadID, messageID);
  }

  const idx = num - 1;
  if (game.cells[idx]) {
    return api.sendMessage("❌ هذه الخانة مأخوذة! اختر خانة ثانية.", threadID, messageID);
  }

  game.cells[idx] = game.turn;
  const winner = checkWinner(game.cells);
  const full   = game.cells.every(c => c !== null);

  if (winner) {
    activeGames.delete(threadID);
    const winnerName = winner === X ? game.p1Name : (game.vsBot ? "البوت 🤖" : game.p2Name);
    return api.sendMessage(
`╔══════════════════════╗
║    ❌  اكس  او  ⭕    ║
╚══════════════════════╝

${buildBoard(game.cells)}

━━━━━━━━━━━━━━━━━━━━━━
🏆 فاز ${winnerName} (${winner}) !
━━━━━━━━━━━━━━━━━━━━━━`,
      threadID, messageID
    );
  }

  if (full) {
    activeGames.delete(threadID);
    return api.sendMessage(
`╔══════════════════════╗
║    ❌  اكس  او  ⭕    ║
╚══════════════════════╝

${buildBoard(game.cells)}

━━━━━━━━━━━━━━━━━━━━━━
🤝 تعادل! ما فاز أحد.
━━━━━━━━━━━━━━━━━━━━━━`,
      threadID, messageID
    );
  }

  if (game.vsBot) {
    game.turn = O;
    const botIdx = botMove(game.cells);
    game.cells[botIdx] = O;

    const winnerAfterBot = checkWinner(game.cells);
    const fullAfterBot   = game.cells.every(c => c !== null);

    if (winnerAfterBot || fullAfterBot) {
      activeGames.delete(threadID);
      const msg = winnerAfterBot
        ? `🤖 فاز البوت! (${O})`
        : "🤝 تعادل! ما فاز أحد.";
      return api.sendMessage(
`╔══════════════════════╗
║    ❌  اكس  او  ⭕    ║
╚══════════════════════╝

${buildBoard(game.cells)}

━━━━━━━━━━━━━━━━━━━━━━
${msg}
━━━━━━━━━━━━━━━━━━━━━━`,
        threadID, messageID
      );
    }

    game.turn = X;
    return api.sendMessage(
      buildMsg(game, `🤖 البوت لعب في خانة ${botIdx + 1}\nدورك الآن! (❌)`),
      threadID,
      (err, info) => {
        if (!err) global.client.handleReply.push({
          name: "اكس_او", author: game.p1,
          messageID: info.messageID, threadID,
          type: "xo_move"
        });
      },
      messageID
    );
  }

  game.turn = game.turn === X ? O : X;
  const nextName = game.turn === X ? game.p1Name : game.p2Name;

  return api.sendMessage(
    buildMsg(game, `🎮 دور ${nextName} (${game.turn})`),
    threadID,
    (err, info) => {
      if (!err) global.client.handleReply.push({
        name: "اكس_او", author: game.turn === X ? game.p1 : game.p2,
        messageID: info.messageID, threadID,
        type: "xo_move"
      });
    },
    messageID
  );
};
