module.exports.config = {
  name: "اوامر",
  version: "3.2.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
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
  const uniqueCommands = [];
  const seenNames = new Set();

  for (const command of commands.values()) {
    const commandConfig = command && command.config;
    const commandName = commandConfig && commandConfig.name;
    if (
      !commandConfig ||
      !commandName ||
      typeof command.run !== "function" ||
      commandConfig.eventType ||
      seenNames.has(commandName)
    ) continue;

    seenNames.add(commandName);
    uniqueCommands.push(command);
  }

  const sections = [
    { key: "account", title: "👤 ❰ الحساب والخدمات العامة ❱", commands: [] },
    { key: "economy", title: "💰 ❰ الاقتصاد والمال ❱", commands: [] },
    { key: "games", title: "🎮 ❰ الألعاب ❱", commands: [] },
    { key: "entertainment", title: "🎭 ❰ الترفيه والذكاء الاصطناعي ❱", commands: [] },
    { key: "system", title: "⚙️ ❰ النظام ❱", commands: [] },
    { key: "developer", title: "👑 ❰ المطوّر فقط ❱", commands: [] }
  ];

  const sectionFor = (command) => {
    const commandConfig = command.config;
    const category = String(commandConfig.commandCategory || "").toLowerCase();
    const permission = Number(
      commandConfig.hasPermssion ?? commandConfig.hasPermission ?? 0
    );

    if (permission >= 2 || category.includes("مطور") || category.includes("admin")) {
      return "developer";
    }
    if (category.includes("اقتصاد") || category.includes("اموال") || category.includes("أموال")) {
      return "economy";
    }
    if (category.includes("العاب") || category.includes("ألعاب")) {
      return "games";
    }
    if (category.includes("ترفيه") || category.includes("ذكاء")) {
      return "entertainment";
    }
    if (category.includes("نظام") || category.includes("خدمات")) {
      return "system";
    }
    return "account";
  };

  for (const command of uniqueCommands) {
    const section = sections.find((item) => item.key === sectionFor(command));
    section.commands.push(command.config.name);
  }

  const commandLines = sections
    .filter((section) => section.commands.length > 0)
    .map((section) => {
      section.commands.sort((a, b) => a.localeCompare(b, "ar"));
      return `${section.title}\n  ${section.commands.map((name) => `${prefix}${name}`).join("  ")}`;
    })
    .join("\n\n");

  const msg =
`╮─◦─◦─◦─◦─◦─◦─◦─◦─◦──◦◦─◦─╭
  🛠️       الأوامر الموجودة فعليًا 🛠️
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
──────────────────────
أهلاً بك يا ${tag} 👋
──────────────────────

${commandLines}

──────────────────────
💡 اكتب اسم الأمر مباشرة، أو استخدم - قبل الأمر إذا أردت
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
