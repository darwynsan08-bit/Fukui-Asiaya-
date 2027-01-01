const fs = require("fs-extra");
const path = __dirname + "/../commands/cache/groupSettings.json";

module.exports.config = {
    name: "guard",
    eventType: ["log:subscribe", "log:unsubscribe", "log:thread-name", "log:user-nickname", "message"],
    version: "1.1.0",
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "مراقب الحماية مع إشعارات التحذير"
};

module.exports.run = async ({ api, event }) => {
    if (!fs.existsSync(path)) return;
    const data = JSON.parse(fs.readFileSync(path));
    const s = data[event.threadID];
    if (!s) return;

    const { logMessageType, logMessageData, senderID, threadID, messageID, body, type } = event;

    if (s[2] && body && (body.includes("http") || body.includes("www."))) {
        const threadInfo = await api.getThreadInfo(threadID);
        if (!threadInfo.adminIDs.some(admin => admin.id == senderID)) {
            api.setMessageReaction("❌", messageID);
            api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  ⚠️  تـحـذيـر أمـنـي
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ الـروابـط مـحـظـورة تـمـامـاً 🔗
  ◈ لـديـك 5 ثـوانٍ لـلـحـذف
  ◈ وإلا سـيـتـم طـردك فـوراً 🚫

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);

            setTimeout(async () => {
                api.unsendMessage(messageID).then(() => {
                    api.removeUserFromGroup(senderID, threadID);
                    api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🚫  تـم الـطـرد
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم طـرد الـعـضـو بـسـبـب
  ◈ مـخـالـفـة قـوانـيـن الـروابـط 🔨

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
                }).catch(() => {});
            }, 5000);
        }
    }

    if (s[1] && logMessageType === "log:thread-name") {
        api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🛡️  حـمـايـة الاسـم
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـغـيـيـر الاسـم مـحـظـور
  ◈ تـمـت إعـادتـه تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        api.setTitle(s.originalTitle, threadID);
    }

    if (s[3] && logMessageType === "log:user-nickname") {
        const targetID = logMessageData.participantID;
        const oldNick = s.originalNicknames[targetID] || "";
        api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🏷️  حـمـايـة الـكـنـيـات
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم رصـد تـغـيـيـر كـنـيـة
  ◈ جـارٍ إلـغـاء الـتـغـيـيـر ↩️

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        api.changeNickname(oldNick, threadID, targetID);
    }

    if (s[4] && logMessageType === "log:unsubscribe") {
        if (logMessageData.leftParticipantID == senderID) {
            api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🔄  مـنـع الـخـروج
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـم رصـد مـحـاولـة خـروج
  ◈ جـارٍ إعـادة الـعـضـو تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
            api.addUserToGroup(senderID, threadID);
        }
    }

    if (s[5]) {
        if (type === "log:subscribe") {
            api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🔔  إشـعـار انـضـمـام
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ عـضـو جـديـد انـضـم إلـى الـمـجـمـوعـة 🎉

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        }
        if (logMessageType === "log:thread-icon") {
            api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🖼️  تـغـيـيـر صـورة الـمـجـمـوعـة
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ قـام أحـدهـم بـتـغـيـيـر صـورة الـمـجـمـوعـة

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        }
    }
};
