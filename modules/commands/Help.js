module.exports.config = {
  name: "اوامر",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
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

  const tag = `@${userName}`;

  const msg =
`╮─◦─◦─◦─◦─◦─◦─◦─◦─◦──◦◦─◦─╭
  🛠️         قائمة الاوامر 🛠️
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
──────────────────────
أهلاً بك يا ${tag} 👋
──────────────────────

👤 ❰ الحساب والشخصية ❱
  ${prefix}تسجيل  ${prefix}هويتي  ${prefix}ملفي
  ${prefix}عمري  ${prefix}جنسي  ${prefix}من_انا  ${prefix}xp

🎨 ❰ تخصيص البطاقة ❱
  ${prefix}هويتي لون [#كود]
  ${prefix}هويتي ثيم [ليلي|نار|غابة|ذهبي|أزرق|ورديّ|فيروزي|أرجواني|رمادي|صحراوي]

💰 ❰ الاقتصاد والمال ❱
  ${prefix}محفظة  ${prefix}تحويل  ${prefix}عمل
  ${prefix}متجر  ${prefix}متصدرين  ${prefix}رهان

🏦 ❰ البنك ❱
  ${prefix}بنك

🎮 ❰ الألعاب الكلاسيكية ❱
  ${prefix}نرد  ${prefix}قنبلة  ${prefix}انفجار  ${prefix}صيد
  ${prefix}تنقيب  ${prefix}حفرة  ${prefix}قتال
  ${prefix}اكيناتور  ${prefix}اكس_او  ${prefix}بانكاي
  ${prefix}تجميع  ${prefix}تفكيك

🎰 ❰ ألعاب الصور ❱
  ${prefix}سلوت  ${prefix}روليت  ${prefix}لوتو
  ${prefix}خمن  ${prefix}بلاك_جاك  ${prefix}صراع  ${prefix}ورق

🎭 ❰ الترفيه ❱
  ${prefix}ريوزاكي  ${prefix}عكس  ${prefix}لوغو  ${prefix}كهف

⚙️ ❰ النظام ❱
  ${prefix}ابتايم  ${prefix}بيانات  ${prefix}xp
  ${prefix}اشعار  ${prefix}تحديث  ${prefix}autopilot

👑 ❰ المطوّر فقط ❱
  ${prefix}مالك  ${prefix}المطور  ${prefix}مشرف  ${prefix}كنيات

──────────────────────
💡 ${prefix}اوامر [أمر] ← تفاصيل أي أمر`;

  const mentionIndex = msg.indexOf(tag);

  return api.sendMessage(
    {
      body: msg,
      mentions: mentionIndex >= 0
        ? [{ tag, id: senderID, fromIndex: mentionIndex }]
        : []
    },
    threadID,
    messageID
  );
};
