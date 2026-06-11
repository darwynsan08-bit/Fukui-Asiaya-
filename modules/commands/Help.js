module.exports.config = {
  name: "اوامر",
  version: "3.1.0",
  hasPermssion: 0,
  credits: "اوتو Dev",
  description: "قائمة الأوامر",
  commandCategory: "نظام",
  usages: "[اسم الأمر]",
  cooldowns: 5
};

module.exports.languages = {
  "en": {
    "moduleInfo": "معلومات الامر\n\nالاسم: %1\nالوصف: %2\nالاستخدام: %3\nالفئة: %4\nوقت الانتظار: %5 ثانية\nالصلاحية: %6\nبواسطة: %7\n\nᎪᏆᎾ ᏴᎾᎢ",
    "user": "مستخدم",
    "adminGroup": "أدمن المجموعة",
    "adminBot": "أدمن البوت"
  }
};

module.exports.run = async function({ api, event, args, getText }) {
  const { commands } = global.client;
  const { threadID, messageID, senderID } = event;

  const threadSetting = global.data.threadData.get(parseInt(threadID)) || {};
  const prefix = threadSetting.PREFIX || global.config.PREFIX;

  const command = commands.get((args[0] || "").toLowerCase());

  if (command) {
    return api.sendMessage(
      getText(
        "moduleInfo",
        command.config.name,
        command.config.description || "لا يوجد وصف",
        `${prefix}${command.config.name} ${command.config.usages || ""}`.trim(),
        command.config.commandCategory || "عام",
        command.config.cooldowns || 1,
        (command.config.hasPermssion == 0)
          ? getText("user")
          : (command.config.hasPermssion == 1)
          ? getText("adminGroup")
          : getText("adminBot"),
        command.config.credits || "غير معروف"
      ),
      threadID,
      messageID
    );
  }

  let userName = "صديقي";
  try {
    const userInfo = await api.getUserInfo(senderID);
    if (userInfo && userInfo[senderID]) {
      userName = userInfo[senderID].name || "صديقي";
    }
  } catch (e) {}

  const msg =
`قائمة الاوامر
اهلا ${userName}

👤 الحساب والشخصية
${prefix}تسجيل  ${prefix}هويتي  ${prefix}ملفي
${prefix}عمري  ${prefix}جنسي  ${prefix}كنيات  ${prefix}من_انا

💰 الاقتصاد
${prefix}محفظة  ${prefix}تحويل  ${prefix}متجر  ${prefix}تنقيب  ${prefix}عمل

🏦 البنك
${prefix}بنك تسجيل  ${prefix}بنك ايداع  ${prefix}بنك سحب
${prefix}بنك عرض  ${prefix}بنك منح

📈 المتصدرين
${prefix}متصدرين

🎮 الالعاب
${prefix}نرد  ${prefix}رهان  ${prefix}انفجار  ${prefix}صيد
${prefix}اكيناتور  ${prefix}بانكاي  ${prefix}اكس_او  ${prefix}قنبلة
حفرة حفر | حفرة دمج | حفرة مصنع  (بدون بادئة)

🎭 الترفيه
${prefix}كهف  ${prefix}عكس  ${prefix}لوغو  ${prefix}ريوزاكي

🔧 ادوات
${prefix}تجميع  ${prefix}تفكيك  ${prefix}autopilot

⚙️ النظام
${prefix}ابتايم  ${prefix}بيانات  ${prefix}xp  ${prefix}اشعار  ${prefix}تحديث

👑 الادارة
${prefix}مشرف  ${prefix}المطور  ${prefix}مالك

${prefix}اوامر [اسم امر] لعرض تفاصيله

ᎪᏆᎾ ᏴᎾᎢ`;

  return api.sendMessage(msg, threadID, messageID);
};
