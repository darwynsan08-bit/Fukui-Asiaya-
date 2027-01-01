const { isDeveloper } = require("../../utils/developerAccess");

module.exports.config = {
  name: "تحديث",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "تحديث appstate.json",
  commandCategory: "⭐️𝗔𝗗𝗠𝗜𝗡⭐️",
  usages: "appstate",
  cooldowns: 5,
  dependencies: {
  }
};

module.exports.run = async function ({ api, event, args }) {
  const fs = require("fs-extra");
  if (!isDeveloper(event.senderID)) return api.sendMessage("ليس لديك إذن لاستخدام هذا الأمر.\nفقط المطوروين", event.threadID, event.messageID);
  let appstate = api.getAppState();
  // convert JSON object to a string
  const data = JSON.stringify(appstate);
  // write file to disk
  fs.writeFile(`${__dirname}/../../appstate.json`, data, 'utf8', (err) => {
    if (err) {
      return api.sendMessage(`Error writing file: ${err}`, event.threadID);
    } else {
      return api.sendMessage(`• تــم الـتـحـديـث بـنـجـاح —͟͟͞͞��.`, event.threadID);
    }
  });

}
