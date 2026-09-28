module.exports.config = {
  name: "joinNoti",
  eventType: ["log:subscribe", "log:unsubscribe"],
  version: "1.0.6",
  credits: "Mirai Team | تعديل: اوتو",
  description: "إشعار انضمام ومغادرة - حماية المطور والرد على الطرد والهروب",
  dependencies: {
    "fs-extra": "",
    "moment-timezone": ""
  }
};

module.exports.run = async function({ api, event, Users }) {
  const { threadID, author, logMessageType, logMessageData } = event;
const developerID = "61583632364472";

  if (logMessageType === "log:subscribe") {
    if (logMessageData.addedParticipants.some(i => i.userFbId == api.getCurrentUserID())) {
      if (author !== developerID) return;
      api.changeNickname(`✦ ${global.config.BOTNAME || "ᎪᏆᎾ ᏴᎾᎢ"}`, threadID, api.getCurrentUserID());
      const botMsg =
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  ✅  تـم الاتـصـال بـنـجـاح
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

   ◈ الـبـوت    : ${global.config.BOTNAME || "ساكونا"}
   ◈ الـبـادئـة : [ اختيارية ]
  ◈ الـمـطـور  : اوتو
   ◈ الأوامـر  : اوامر

━━━━━━━━━━━━━━━━━━━━━
    ✦  ${global.config.BOTNAME || "ساكونا"}  ✦
━━━━━━━━━━━━━━━━━━━━━`;
      return api.sendMessage(botMsg, threadID);
    }

    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const nameArray = logMessageData.addedParticipants.map(i => i.fullName);
      const mentions = logMessageData.addedParticipants.map(i => ({ tag: i.fullName, id: i.userFbId }));
      const authorData = await Users.getData(author);
      const adderName = authorData?.name || "رابط الدعوة";
      const time = require("moment-timezone").tz("Africa/Khartoum").format("hh:mm A ◦ DD/MM/YYYY");
      const msg =
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🎉  أهـلاً وسـهـلاً
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ الـعـضـو    : ${nameArray.join(", ")}
  ◈ الـمـجـمـوعـة : ${threadInfo.threadName}
  ◈ أضـافـك    : ${adderName}
  ◈ تـرتـيـبـك  : #${threadInfo.participantIDs.length}
  ◈ وقـت الانـضـمـام : ${time}

━━━━━━━━━━━━━━━━━━━━━
    ✦  ${global.config.BOTNAME || "ساكونا"}  ✦
━━━━━━━━━━━━━━━━━━━━━`;
      return api.sendMessage({ body: msg, mentions }, threadID);
    } catch (e) { console.log(e); }
  }

  if (logMessageType === "log:unsubscribe") {
    const leftID = logMessageData.leftParticipantFbId;
    if (leftID == api.getCurrentUserID()) return;

    if (author != leftID) {
      return api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🚫  إشـعـار طـرد
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم طـرد عـضـو مـن الـمـجـمـوعـة 🔨

━━━━━━━━━━━━━━━━━━━━━
    ✦  ${global.config.BOTNAME || "ساكونا"}  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
    }

    api.addUserToGroup(leftID, threadID, (err) => {
      if (err) {
        return api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🚪  إشـعـار مـغـادرة
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ حـاول الـمـغـادرة لـكـن تـعـذّر إعـادتـه ❌

━━━━━━━━━━━━━━━━━━━━━
    ✦  ${global.config.BOTNAME || "ساكونا"}  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
      } else {
        return api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🔄  إشـعـار مـغـادرة
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ حـاول الـمـغـادرة.. لـن يـنـفـع 😏
  ◈ تـمـت إعـادتـه تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
      }
    });
  }
};
