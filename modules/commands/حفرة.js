module.exports.config = {
  name: "حفرة",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "لعبة الحفر، الدمج والبيع في المصنع",
  commandCategory: "العاب",
  usages: "[حفر / دمج / مصنع]",
  cooldowns: 5,
  usePrefix: false
};

if (!global.dig_game) global.dig_game = new Map();

const ITEMS = {
  "فحم":   { emoji: "🌑", price: 10 },
  "حديد":  { emoji: "⚙️", price: 50 },
  "فضة":   { emoji: "🥈", price: 200 },
  "ذهب":   { emoji: "🥇", price: 1000 },
  "الماس": { emoji: "💎", price: 5000 }
};

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  let userData = global.dig_game.get(senderID) || { inventory: {}, balance: 0 };

  const action = args[0];

  if (action === "حفر") {
    const rand = Math.random() * 100;
    let found = "حجر";
    let emoji = "🪨";

    if (rand < 2)       { found = "الماس"; emoji = ITEMS["الماس"].emoji; }
    else if (rand < 7)  { found = "ذهب";   emoji = ITEMS["ذهب"].emoji; }
    else if (rand < 15) { found = "فضة";   emoji = ITEMS["فضة"].emoji; }
    else if (rand < 35) { found = "حديد";  emoji = ITEMS["حديد"].emoji; }
    else if (rand < 70) { found = "فحم";   emoji = ITEMS["فحم"].emoji; }

    if (found !== "حجر") {
      userData.inventory[found] = (userData.inventory[found] || 0) + 1;
      global.dig_game.set(senderID, userData);
      return api.sendMessage(`⛏️ | حفرت بعمق ولقيت: ${found} ${emoji}!`, threadID, messageID);
    } else {
      return api.sendMessage(`🪨 | ما لقيت والو غير الحجر.. عاود حفر كاش ما يخرجلك!`, threadID, messageID);
    }
  }

  if (action === "دمج") {
    let merged = false;
    let msg = "🔄 | جاري دمج المتشابهات لتطوير الغنائم...\n";

    for (let item in userData.inventory) {
      if (userData.inventory[item] >= 2) {
        let nextItem = "";
        if (item === "فحم")       nextItem = "حديد";
        else if (item === "حديد") nextItem = "فضة";
        else if (item === "فضة")  nextItem = "ذهب";
        else if (item === "ذهب")  nextItem = "الماس";

        if (nextItem) {
          userData.inventory[item] -= 2;
          userData.inventory[nextItem] = (userData.inventory[nextItem] || 0) + 1;
          msg += `✨ دمجت 2 من ${item} وطلعتلك 1 ${nextItem}!\n`;
          merged = true;
        }
      }
    }

    if (!merged) return api.sendMessage("⚠️ | ما عندكش بزاف حوايج متشابهة باش تدمجهم (لازم 2 من نفس النوع).", threadID, messageID);

    global.dig_game.set(senderID, userData);
    return api.sendMessage(msg, threadID, messageID);
  }

  if (action === "مصنع") {
    let totalGain = 0;
    let itemsSold = 0;

    for (let item in userData.inventory) {
      if (ITEMS[item]) {
        totalGain += userData.inventory[item] * ITEMS[item].price;
        itemsSold += userData.inventory[item];
        delete userData.inventory[item];
      }
    }

    if (totalGain === 0) return api.sendMessage("🏭 | المصنع فارغ، روح حفر وجيب كاش ما تبيع!", threadID, messageID);

    userData.balance += totalGain;
    global.dig_game.set(senderID, userData);

    return api.sendMessage(
      `🏭 | دخلت للمصنع وبعت ${itemsSold} قطعة..\n💰 الربح الصافي: ${totalGain} دينار!\n🏦 رصيدك الحالي: ${userData.balance} دينار.`,
      threadID, messageID
    );
  }

  let invMsg = "";
  for (let item in userData.inventory) {
    if (userData.inventory[item] > 0) invMsg += `\n- ${ITEMS[item] ? ITEMS[item].emoji : "🔹"} ${item}: ${userData.inventory[item]}`;
  }

  return api.sendMessage(
    `⛏️ لعبة الحفرة المتطورة ⛏️\n` +
    `--------------------------\n` +
    `💰 رصيدك: ${userData.balance} دينار` +
    `\n🎒 حقيبتك: ${invMsg || "فارغة"}\n` +
    `--------------------------\n` +
    `استعمل الاوامر:\n` +
    `• حفرة حفر  (باش تحفر)\n` +
    `• حفرة دمج  (باش تطلع المستوى)\n` +
    `• حفرة مصنع (باش تبيع وتخلص)\n\nᎪᏆᎾ ᏴᎾᎢ`,
    threadID, messageID
  );
};
