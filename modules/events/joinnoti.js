const { frameMessage } = require("../../utils/eventMessageStyle");
const { isDeveloper } = require("../../utils/developerAccess");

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

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function progressText(percent) {
  const filled = Math.floor(percent / 20);
  const bar = "▰".repeat(filled) + "▱".repeat(5 - filled);
  return `جاري التشغيل... ⏳\n ${bar}  ${percent}%`;
}

function sendAndWait(api, message, threadID) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, info) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve(info);
    };

    try {
      const result = api.sendMessage(message, threadID, finish);
      if (result && typeof result.then === "function") {
        result.then((info) => finish(null, info), finish);
      }
    } catch (error) {
      finish(error);
    }
  });
}

async function showStartupProgress(api, threadID) {
  const finalMessage = "تم الإتصال بنجاح~[✅]";
  let sent;

  try {
    sent = await sendAndWait(api, frameMessage(progressText(0)), threadID);
  } catch (error) {
    console.error("[joinNoti] تعذر إرسال رسالة بدء التشغيل:", error.message || error);
    return;
  }

  if (!sent?.messageID || typeof api.editMessage !== "function") {
    return api.sendMessage(frameMessage(finalMessage), threadID);
  }

  for (const percent of [20, 40, 60, 80, 100]) {
    await wait(350);
    try {
      await api.editMessage(frameMessage(progressText(percent)), sent.messageID);
    } catch (error) {
      console.error("[joinNoti] تعذر تحديث شريط التشغيل:", error.message || error);
      break;
    }
  }

  await wait(350);
  try {
    await api.editMessage(frameMessage(finalMessage), sent.messageID);
  } catch (error) {
    console.error("[joinNoti] تعذر تعديل رسالة نجاح التشغيل:", error.message || error);
    return api.sendMessage(frameMessage(finalMessage), threadID);
  }
}

module.exports.run = async function({ api, event, Users }) {
  const { threadID, author, logMessageType, logMessageData } = event;

  if (logMessageType === "log:subscribe") {
    if (logMessageData.addedParticipants.some(i => i.userFbId == api.getCurrentUserID())) {
      if (!isDeveloper(author)) return;
      api.changeNickname(`✦ ${global.config.BOTNAME || "ᎪᏆᎾ ᏴᎾᎢ"}`, threadID, api.getCurrentUserID());
      return showStartupProgress(api, threadID);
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
