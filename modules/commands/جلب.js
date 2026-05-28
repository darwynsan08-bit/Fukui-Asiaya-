const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "جلب",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "Ryuzaki Dev",
  description: "جلب كود أي أمر من البوت",
  commandCategory: "مطور",
  usages: "جلب [اسم الأمر]",
  usePrefix: true,
  cooldowns: 3
};

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID } = event;

  if (!args[0]) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  جلب الكود 📂
╰────────────────╯

 ╰─▫ اكتب: جلب [اسم الأمر]
 ╰─▫ مثال: -جلب prefix

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  const cmdName = args.join(" ").trim();
  const cmdPath = path.join(__dirname, `${cmdName}.js`);

  if (!fs.existsSync(cmdPath)) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  خطأ ❌
╰────────────────╯

 ╰─▫ الأمر "${cmdName}" غير موجود

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  const code = fs.readFileSync(cmdPath, "utf8");

  const header =
`╭────────────────╮
  ⎔  كود الأمر: ${cmdName} 📄
╰────────────────╯

`;

  const footer =
`
  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;

  return api.sendMessage(header + code + footer, threadID, messageID);
};
