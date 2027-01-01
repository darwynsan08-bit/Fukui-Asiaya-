const {
  getProtectData,
  saveProtectData,
  saveGroupImage
} = require("../../utils/groupProtectionSettings");

module.exports.config = {
  name: "إعدادات",
  aliases: ["settings"],
  version: "1.0.0",
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "إدارة إعدادات الحماية في المجموعة",
  commandCategory: "إعدادات المجموعة",
  usages: "إعدادات",
  hasPermssion: 1,
  cooldowns: 3
};

function createMenu(data) {
  const status = (enabled) => enabled ? "✅" : "❌";

  return `
╭───『 ⚙️ إعدادات الحماية 』───╮
│
│ 1️⃣ حماية اسم المجموعة ${status(data.protectName)}
│ 2️⃣ حماية صورة المجموعة ${status(data.protectImage)}
│ 3️⃣ حماية كنيات الأعضاء ${status(data.protectNick)}
│ 4️⃣ تشغيل / إيقاف الحماية ${status(data.active)}
│
╰────────────────────────╯
رد برقم الإعداد الذي تريد تغييره.
`;
}

function askToSave(api, event, handleReply, data, message) {
  api.sendMessage(message, event.threadID, (error, info) => {
    if (error || !info?.messageID) return;
    global.client.handleReaction.push({
      name: module.exports.config.name,
      messageID: info.messageID,
      author: String(event.senderID),
      threadID: String(event.threadID),
      menuMessageID: handleReply.messageID,
      data
    });
  }, event.messageID);
}

module.exports.run = async function ({ api, event }) {
  if (!event.isGroup) {
    return api.sendMessage("هذا الأمر يعمل داخل المجموعات فقط.", event.threadID, event.messageID);
  }

  try {
    const data = getProtectData(event.threadID);
    const threadInfo = await api.getThreadInfo(event.threadID);
    const members = Array.isArray(threadInfo.userInfo) ? threadInfo.userInfo : [];

    if (!data.active || !data.protectName) data.name = threadInfo.threadName || "";
    if (!data.active || !data.protectImage) data.imageSrc = threadInfo.imageSrc || "";
    if (!data.active || !data.protectNick) {
      data.nicknames = Object.fromEntries(
        members.map((member) => [String(member.id), member.nickname || ""])
      );
    }

    api.sendMessage(createMenu(data), event.threadID, (error, info) => {
      if (error || !info?.messageID) return;
      global.client.handleReply.push({
        name: module.exports.config.name,
        author: String(event.senderID),
        threadID: String(event.threadID),
        messageID: info.messageID,
        type: "menu",
        data
      });
    }, event.messageID);
  } catch (error) {
    console.error("Failed to open group protection settings:", error);
    return api.sendMessage("تعذر تحميل إعدادات الحماية لهذه المجموعة.", event.threadID, event.messageID);
  }
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (String(event.senderID) !== String(handleReply.author)) return;
  if (String(event.threadID) !== String(handleReply.threadID)) return;

  const choice = Number.parseInt(String(event.body || "").trim(), 10);
  const data = handleReply.data;
  const toggles = {
    1: ["protectName", "🛡️ تم تغيير حالة حماية الاسم."],
    2: ["protectImage", "🖼️ تم تغيير حالة حماية الصورة."],
    3: ["protectNick", "👤 تم تغيير حالة حماية الكنيات."],
    4: ["active", "⚙️ تم تغيير حالة نظام الحماية."]
  };
  const selected = toggles[choice];

  if (!selected) {
    return api.sendMessage("رقم غير صالح. اختر رقمًا من 1 إلى 4.", event.threadID, event.messageID);
  }

  const [key, message] = selected;
  if (key === "protectImage" && !data.protectImage) {
    try {
      await saveGroupImage(event.threadID, data.imageSrc);
    } catch (error) {
      console.error("Failed to back up the group image:", error);
      return api.sendMessage(
        "تعذر حفظ نسخة من صورة المجموعة؛ لم يتم تفعيل حمايتها.",
        event.threadID,
        event.messageID
      );
    }
  }

  data[key] = !data[key];
  askToSave(api, event, handleReply, data, `${message}\nاضغط 👍 لحفظ التغييرات.`);
};

module.exports.handleReaction = async function ({ api, event, handleReaction }) {
  const senderID = event.userID || event.senderID;
  if (String(senderID) !== String(handleReaction.author)) return;
  if (String(event.threadID) !== String(handleReaction.threadID)) return;
  if (event.reaction !== "👍") return;

  try {
    saveProtectData(event.threadID, handleReaction.data);
    global.client.handleReaction = global.client.handleReaction.filter(
      (entry) => entry.menuMessageID !== handleReaction.menuMessageID
    );
    global.client.handleReply = global.client.handleReply.filter(
      (entry) => entry.messageID !== handleReaction.menuMessageID
    );
    return api.sendMessage("✅ تم حفظ إعدادات الحماية وتحديثها.", event.threadID);
  } catch (error) {
    console.error("Failed to save group protection settings:", error);
    return api.sendMessage("❌ تعذر حفظ إعدادات الحماية.", event.threadID);
  }
};
