module.exports.config = {
  name: "اوامر",
  version: "3.1.0",
  hasPermssion: 0,
  credits: "اوتو Dev",
  description: "قائمة الأوامر بشكل منسق",
  commandCategory: "نظام",
  usages: "[اسم الأمر]",
  cooldowns: 5
};

module.exports.languages = {
  "en": {
    "moduleInfo": "「 %1 」\n%2\n\n❯ الاستخدام: %3\n❯ الفئة: %4\n❯ وقت الانتظار: %5 ثانية\n❯ الصلاحية: %6\n\n» بواسطة %7 «",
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
        command.config.credits || "—"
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
`╮─◦─◦─◦─◦─◦─◦─◦─◦─◦──◦◦─◦─╭
  🛠️         قائمة الاوامر 🛠️
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
──────────────────────
أهلاً بك يا ${userName} 👋
──────────────────────

👤 ❰ الحساب والشخصية ❱
  ${prefix}تسجيل  ${prefix}هويتي  ${prefix}ملفي
  ${prefix}عمري  ${prefix}جنسي  ${prefix}كنيات  ${prefix}من_انا

💰 ❰ الاقتصاد ❱
  ${prefix}محفظة  ${prefix}تحويل  ${prefix}متجر  ${prefix}تنقيب  ${prefix}عمل

🏦 ❰ البنك ❱
  ${prefix}بنك تسجيل  ${prefix}بنك ايداع  ${prefix}بنك سحب
  ${prefix}بنك عرض  ${prefix}بنك منح

📈 ❰ المتصدرين ❱
  ${prefix}متصدرين

🎮 ❰ الألعاب ❱
  ${prefix}نرد  ${prefix}رهان  ${prefix}انفجار  ${prefix}صيد
  ${prefix}اكيناتور  ${prefix}بانكاي  ${prefix}xo  ${prefix}قنبلة  ${prefix}حفرة  ${prefix}اكس_او

🎭 ❰ الترفيه ❱
  ${prefix}كهف  ${prefix}عكس  ${prefix}لوغو
  ${prefix}ريوزاكي  ${prefix}عمري

🔧 ❰ أدوات ❱
  ${prefix}تجميع  ${prefix}تفكيك  ${prefix}autopilot

⚙️ ❰ النظام ❱
  ${prefix}ابتايم  ${prefix}بيانات  ${prefix}xp
  ${prefix}اشعار  ${prefix}تحديث

👑 ❰ الإدارة ❱
  ${prefix}مشرف  ${prefix}المطور  ${prefix}مالك

──────────────────────
💡 ${prefix}اوامر [أمر] ← تفاصيل أي أمر`;

  return api.sendMessage(msg, threadID, messageID);
};
