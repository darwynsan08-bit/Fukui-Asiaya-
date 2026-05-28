module.exports.config = {
  name: "محفظة",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "عرض رصيدك ومحفظتك مع البوت",
  commandCategory: "اقتصاد",
  usages: "محفظة [@تاغ]",
  usePrefix: true,
  cooldowns: 5
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID, mentions } = event;

  let targetID = senderID;
  let targetName = await Users.getNameUser(senderID);

  if (Object.keys(mentions).length > 0) {
    targetID = Object.keys(mentions)[0];
    targetName = mentions[targetID].replace("@", "");
  }

  const data = await Currencies.getData(targetID);
  const money = data.money || 0;
  const exp   = data.exp   || 0;
  const level = Math.floor(exp / 10) + 1;

  const rank =
    money >= 100000 ? "💎 أسطوري"  :
    money >= 50000  ? "🥇 ذهبي"    :
    money >= 20000  ? "🥈 فضي"     :
    money >= 5000   ? "🥉 برونزي"  :
    money >= 1000   ? "🔰 مبتدئ"   :
                      "🪨 بلا رتبة";

  const bar = buildBar(exp % 10, 10);

  const isSelf = targetID === senderID;
  const title  = isSelf ? "محفظتك 💰" : `محفظة ${targetName} 💰`;

  const msg =
`╭────────────────╮
  ⎔  ${title}
╰────────────────╯

 ⊞ ◜ بـيـانـات الـمـحـفـظـة ◞
 ├─▫ الاسم      : ${targetName}
 ├─▫ الرصيد     : 💵 ${money.toLocaleString()} $
 ├─▫ المستوى    : ⭐ ${level}
 ├─▫ الخبرة     : ${bar} ${exp % 10}/10
 ╰─▫ الرتبة     : ${rank}

 ⊞ ◜ كـيـف تـزيـد رصـيـدك؟ ◞
 ├─▫ -رهان [مبلغ] ← سلوت
 ├─▫ -تحدي       ← تحدي الأسئلة
 ╰─▫ -لعبة       ← ألعاب أخرى

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;

  return api.sendMessage(msg, threadID, messageID);
};

function buildBar(current, max) {
  const filled = Math.round((current / max) * 10);
  return "▓".repeat(filled) + "░".repeat(10 - filled);
}
