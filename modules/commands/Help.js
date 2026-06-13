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
`╮─◦─◦─◦─◦─◦─◦─◦─◦─◦──◦◦─◦─╭
  🛠️         قائمة----الاوامر 🛠️
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
──────────────────────
أهلاً بك يا ${userName} 👋
──────────────────────

👤 ❰ الحساب والشخصية ❱
  ${prefix}تسجيل  ${prefix}هويتي  ${prefix}ايدي  ${prefix}ملفي
  ${prefix}عمري  ${prefix}جنسي  ${prefix}اسم  ${prefix}كنيتي

🎨 ❰ تخصيص البطاقة ❱
  ${prefix}هويتي لون [#كود]
  ${prefix}هويتي ثيم [ليلي|نار|غابة|ذهبي|أزرق|ورديّ|فيروزي|أرجواني|رمادي|صحراوي]

💰 ❰ الاقتصاد والمال ❱
  ${prefix}رصيدي  ${prefix}تحويل  ${prefix}هديتي
  ${prefix}عمل  ${prefix}متجر  ${prefix}شراء  ${prefix}حقيبتي

🏦 ❰ البنك والقروض ❱
  ${prefix}بنك  ${prefix}ايداع  ${prefix}سحب  ${prefix}قرض  ${prefix}قروض
  ${prefix}مسح_قرض  ${prefix}فوائد  ${prefix}فائدة

📈 ❰ الاستثمار والزراعة ❱
  ${prefix}اسهم  ${prefix}مزرعة  ${prefix}منجم

🎮 ❰ الألعاب والرهانات ❱
  ${prefix}نرد  ${prefix}لعبة  ${prefix}رهان  ${prefix}خمن  ${prefix}روليت
  ${prefix}سؤال  ${prefix}كرة  ${prefix}صورة  ${prefix}قنبلة

🗺️ ❰ المغامرة والـ RPG ❱
  ${prefix}مغامرة  ${prefix}سجن  ${prefix}دنجون  ${prefix}غزو
  ${prefix}مبارزة  ${prefix}عجلة_الحظ

🏰 ❰ الفريق والنقابة ❱
  ${prefix}فريق  ${prefix}متصدرون  ${prefix}لائحة

💍 ❰ الزواج والمجتمع ❱
  ${prefix}زواج  ${prefix}نصيبي  ${prefix}شكر

⚔️ ❰ التفاعل ❱
  ${prefix}صفع  ${prefix}لكمة  ${prefix}ركلة  ${prefix}نطحة  ${prefix}ميم

🎭 ❰ الترفيه ❱
  ${prefix}نكتة  ${prefix}مثل  ${prefix}قل  ${prefix}انطق
  ${prefix}طقس  ${prefix}صلاة  ${prefix}رياضيات

🛡️ ❰ إدارة المجموعة ❱
  ${prefix}طرد  ${prefix}حذف_عضو  ${prefix}رفع_مشرف
  ${prefix}تحذير  ${prefix}تصفير  ${prefix}حذف  ${prefix}حظر
  ${prefix}إيقاف_هنا  ${prefix}تشغيل_هنا

⚙️ ❰ إعدادات البوت ❱
  ${prefix}كولداون  ${prefix}وضع_البوت  ${prefix}مساعدة

👑 ❰ المطوّر فقط ❱
  ${prefix}المالك  ${prefix}شحن  ${prefix}خصم  ${prefix}تعويض_الخبرة
  ${prefix}تعطيل  ${prefix}تفعيل  ${prefix}معدل_الفائدة  ${prefix}مكافأة

──────────────────────
💡 ${prefix}اوامر [أمر] ← تفاصيل أي أمر`;

  return api.sendMessage(msg, threadID, messageID);
};
