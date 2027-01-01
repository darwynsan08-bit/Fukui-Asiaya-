const { isDeveloper } = require("../../utils/developerAccess");
const {
  getThreadRestriction,
  setThreadRestriction
} = require("../../utils/threadRestriction");

const UNRESTRICT_ACTIONS = new Set(["فك", "الغاء", "إلغاء", "unrestrict"]);
const STATUS_ACTIONS = new Set(["حالة", "status"]);

module.exports.config = {
  name: "تقييد",
  aliases: ["restrict"],
  version: "1.0.0",
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "تقييد البوت أو فك التقييد في المجموعة الحالية",
  commandCategory: "المطور",
  usages: "تقييد [السبب] | تقييد فك | تقييد حالة",
  hasPermssion: 2,
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args, Threads }) {
  const { threadID, messageID, senderID, isGroup } = event;

  if (!isGroup) {
    return api.sendMessage("هذا الأمر يعمل داخل المجموعات فقط.", threadID, messageID);
  }

  if (!isDeveloper(senderID)) {
    return api.sendMessage("هذا الأمر مخصص لمطوري البوت فقط.", threadID, messageID);
  }

  try {
    const action = String(args[0] || "").toLowerCase();
    const current = await getThreadRestriction(Threads, threadID);
    const isActive = Boolean(current?.active);

    if (STATUS_ACTIONS.has(action)) {
      if (!isActive) {
        return api.sendMessage("✅ البوت يعمل بشكل طبيعي في هذه المجموعة.", threadID, messageID);
      }

      const reasonLine = current.reason ? `\n📝 السبب: ${current.reason}` : "";
      return api.sendMessage(`🚫 البوت مقيّد في هذه المجموعة.${reasonLine}`, threadID, messageID);
    }

    if (UNRESTRICT_ACTIONS.has(action)) {
      if (!isActive) {
        return api.sendMessage("⚠️ البوت غير مقيّد في هذه المجموعة.", threadID, messageID);
      }

      await setThreadRestriction(Threads, threadID, {
        active: false,
        reason: "",
        by: String(senderID),
        at: Date.now()
      });

      return api.sendMessage(
        "✅ تم فك تقييد البوت في هذه المجموعة، يمكن للجميع استخدامه الآن.",
        threadID,
        messageID
      );
    }

    if (isActive) {
      return api.sendMessage("⚠️ البوت مقيّد في هذه المجموعة بالفعل.", threadID, messageID);
    }

    const reason = args.join(" ").trim();
    await setThreadRestriction(Threads, threadID, {
      active: true,
      reason,
      by: String(senderID),
      at: Date.now()
    });

    const reasonLine = reason ? `\n📝 السبب: ${reason}` : "";
    return api.sendMessage(
      `🚫 تم تقييد البوت في هذه المجموعة لجميع الأعضاء.\nلن يرد البوت حتى يفك المطور التقييد.${reasonLine}`,
      threadID,
      messageID
    );
  } catch (error) {
    console.error("Failed to update the thread restriction:", error);
    return api.sendMessage("❌ حدث خطأ أثناء تنفيذ الأمر.", threadID, messageID);
  }
};
