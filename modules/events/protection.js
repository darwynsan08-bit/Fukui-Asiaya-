const fs = require("fs-extra");

module.exports.config = {
  name: "protection",
  eventType: ["log:thread-name", "log:thread-icon", "log:user-nickname", "log:unsubscribe"],
  version: "1.5.0",
  credits: "Ryuzaki Dev",
  description: "إعادة البيانات الأصلية عند التغيير"
};

module.exports.run = async function({ api, event, Threads }) {
  const { threadID, logMessageType, logMessageData, author } = event;
  const botID = api.getCurrentUserID();

  if (!global.config.protection || !global.config.protection[threadID]) return;
  const settings = global.config.protection[threadID];
  const threadData = (await Threads.getData(threadID)).data || {};

  if (logMessageType == "log:thread-name" && settings.name && author != botID) {
    api.setTitle(threadData.lastOriginalName || "", threadID);
    api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🛡️  حـمـايـة الاسـم
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم رصـد تـغـيـيـر الاسـم
  ◈ تـمـت إعـادتـه تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
  }

  if (logMessageType == "log:user-nickname" && settings.nick && author != botID) {
    const { participant_id } = logMessageData;
    const oldNick = (threadData.lastOriginalNicks || {})[participant_id] || "";
    api.changeNickname(oldNick, threadID, participant_id);
    api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🏷️  حـمـايـة الـكـنـيـات
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم رصـد تـغـيـيـر كـنـيـة
  ◈ جـارٍ إلـغـاء الـتـغـيـيـر ↩️

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
  }

  if (logMessageType == "log:thread-icon" && settings.icon && author != botID) {
    const path = __dirname + `/cache/icon_${threadID}.png`;
    if (fs.existsSync(path)) {
      api.changeGroupImage(fs.createReadStream(path), threadID);
      api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🖼️  حـمـايـة الـصـورة
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم رصـد تـغـيـيـر الـصـورة
  ◈ تـمـت إعـادتـهـا تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
    }
  }

  if (logMessageType == "log:unsubscribe" && settings.antiOut) {
    if (author == logMessageData.leftParticipantId && author != botID) {
      api.addUserToGroup(author, threadID, (err) => {
        if (!err) api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🔄  مـنـع الـخـروج
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ حـاولـت الـمـغـادرة.. لـن يـنـفـع 😏
  ◈ تـمـت إعـادتـك تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
      });
    }
  }
};
