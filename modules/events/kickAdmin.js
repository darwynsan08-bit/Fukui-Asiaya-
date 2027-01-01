module.exports.config = {
  name: "kickAdmin",
  eventType: ["log:unsubscribe"],
  version: "1.0.0",
  credits: "Fukui-Asiayaۦ٭ۦ٭",
};

module.exports.run = async function({ api, event }) {
  try {
    const kickedUser = event.logMessageData.leftParticipant;
    if (kickedUser) {
      const message =
`╭─◦─◦─◦─◦─◦─◦─◦─◦─◦─╮
  🚫  إشـعـار طـرد
╰─◦─◦─◦─◦─◦─◦─◦─◦─◦─╯

  ◈ الـعـضـو : ${kickedUser.fullName}
  ◈ تـم طـرده مـن الـمـجـمـوعـة 🔨

━━━━━━━━━━━━━━━━━━━━━
    ✦  ᎪᏆᎾ ᏴᎾᎢ  ✦
━━━━━━━━━━━━━━━━━━━━━`;
      await api.sendMessage(message, event.threadID);
    }
  } catch (err) {
    console.error(err);
  }
};
