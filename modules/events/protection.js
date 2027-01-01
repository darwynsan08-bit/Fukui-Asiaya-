const fs = require("fs-extra");
const {
  getProtectData,
  getImagePath
} = require("../../utils/groupProtectionSettings");

module.exports.config = {
  name: "protection",
  eventType: ["log:thread-name", "log:thread-icon", "log:thread-image", "log:user-nickname", "log:unsubscribe"],
  version: "1.5.0",
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "إعادة البيانات الأصلية عند التغيير"
};

module.exports.run = async function({ api, event, Threads }) {
  const { threadID, logMessageType, logMessageData, author } = event;
  const botID = api.getCurrentUserID();
  let protectData;
  try {
    protectData = getProtectData(threadID);
  } catch (error) {
    console.error("Failed to load group protection settings:", error);
    protectData = {};
  }

  const legacySettings = global.config.protection?.[threadID] || {};
  const threadRecord = await Threads.getData(threadID);
  const threadData = threadRecord?.data || {};
  const isOtherAuthor = String(author) !== String(botID);

  if (logMessageType == "log:thread-name" && isOtherAuthor) {
    const useMenuSetting = protectData.active && protectData.protectName;
    const shouldProtect = useMenuSetting || legacySettings.name;
    const originalName = useMenuSetting ? protectData.name : threadData.lastOriginalName;
    if (shouldProtect && typeof originalName === "string") {
      await api.setTitle(originalName, threadID);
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
  }

  if (logMessageType == "log:user-nickname" && isOtherAuthor) {
    const participantID =
      logMessageData?.participant_id ||
      logMessageData?.participantID ||
      logMessageData?.participantId;
    const useMenuSetting = protectData.active && protectData.protectNick;
    const shouldProtect = useMenuSetting || legacySettings.nick;
    const hasMenuNickname = participantID != null &&
      Object.prototype.hasOwnProperty.call(protectData.nicknames || {}, String(participantID));
    const oldNick = useMenuSetting && hasMenuNickname
      ? protectData.nicknames[String(participantID)]
      : (threadData.lastOriginalNicks || {})[participantID] || "";
    if (shouldProtect && participantID != null) {
      await api.changeNickname(oldNick, threadID, participantID);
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
  }

  if ((logMessageType == "log:thread-icon" || logMessageType == "log:thread-image") && isOtherAuthor) {
    const useMenuSetting = protectData.active && protectData.protectImage;
    const legacyImagePath = __dirname + `/cache/icon_${threadID}.png`;
    const imagePath = useMenuSetting ? getImagePath(threadID) : legacyImagePath;
    const shouldProtect = useMenuSetting || legacySettings.icon;
    if (shouldProtect && fs.existsSync(imagePath)) {
      api.changeGroupImage(fs.createReadStream(imagePath), threadID);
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

  if (logMessageType == "log:unsubscribe" && legacySettings.antiOut) {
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
