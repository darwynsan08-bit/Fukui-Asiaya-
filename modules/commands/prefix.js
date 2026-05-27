module.exports.config = {
  name: "prefix",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "عرض بادئة النظام وبادئة المجموعة",
  commandCategory: "نظام",
  usages: "prefix",
  usePrefix: false,
  cooldowns: 5
};

module.exports.run = async function({ api, event, Threads }) {
  const { threadID, messageID } = event;

  const globalPrefix = global.config.PREFIX || "-";
  const botName = global.config.BOTNAME || "Ryuzaki Bot";

  let threadPrefix = globalPrefix;
  try {
    const threadData = await Threads.getData(threadID);
    const data = threadData.data || {};
    threadPrefix = data.PREFIX || globalPrefix;
  } catch (e) {
    threadPrefix = globalPrefix;
  }

  const samePrefix = threadPrefix === globalPrefix;

  const message =
`╭────────────────╮
  ⎔  PREFIX SYSTEM ⚙️
╰────────────────╯

 ⊞ ◜ مـعـلـومـات الـبـوت ◞
 ├─▫ الـبـوت      : ${botName}
 ├─▫ الـبـادئـة الـعـامـة  : [ ${globalPrefix} ]
 ├─▫ بـادئـة الـمـجـمـوعـة : [ ${threadPrefix} ]
 ╰─▫ الـحـالـة    : ${samePrefix ? "✅ مـوحّـدة" : "⚡ مـخـصـصـة"}

 ⊞ ◜ طـريـقـة الاسـتـخـدام ◞
 ├─▫ ${threadPrefix}اوامر  ← لـعـرض قـائـمـة الأوامـر
 ├─▫ ${threadPrefix}ابتايم ← لـعـرض حـالـة الـنـظـام
 ╰─▫ prefix       ← لـعـرض هـذه الـرسـالـة (بـدون بـادئـة)

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;

  return api.sendMessage(message, threadID, messageID);
};
