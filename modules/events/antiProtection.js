module.exports.config = {
  name: "antiProtection",
  eventType: ["log:thread-name", "log:thread-icon", "log:user-nickname", "log:unsubscribe"],
  run: async function ({ api, event, Threads }) {
    const { threadID, logMessageType, logMessageData, author } = event;
    const botID = api.getCurrentUserID();

    const thread = await Threads.getData(threadID);
    const anti = thread.data.antiSettings || {};

    switch (logMessageType) {
      case "log:thread-name":
        if (anti.antiChangeGroupName && author !== botID) {
          api.setTitle(thread.data.threadName || "Group", threadID);
          api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🛡️  حـمـايـة الاسـم
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـغـيـيـر اسـم الـمـجـمـوعـة مـحـظـور
  ◈ تـمـت إعـادتـه تـلـقـائـيـاً ✅

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        }
        break;

      case "log:thread-icon":
        if (anti.antiChangeGroupImage && author !== botID) {
          api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🖼️  حـمـايـة الـصـورة
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـغـيـيـر صـورة الـمـجـمـوعـة مـحـظـور
  ◈ تـم تـجـاهـل الـتـغـيـيـر 🚫

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        }
        break;

      case "log:user-nickname":
        if (anti.antiChangeNickname && author !== botID) {
          api.setUserNickname(logMessageData.oldNickname || "", threadID, logMessageData.participantID);
          api.sendMessage(
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🏷️  حـمـايـة الـكـنـيـات
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ تـغـيـيـر الألـقـاب مـحـظـور
  ◈ جـارٍ إلـغـاء الـتـغـيـيـر ↩️

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`, threadID);
        }
        break;

      case "log:unsubscribe":
        if (anti.antiOut && logMessageData.leftParticipantID !== botID) {
          if (author === logMessageData.leftParticipantID) {
            api.addUserToGroup(logMessageData.leftParticipantID, threadID, (err) => {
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
        break;
    }
  }
};
