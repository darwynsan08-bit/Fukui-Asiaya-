module.exports = function ({ api, models, Users, Threads, Currencies }) {
const stringSimilarity = require("string-similarity"),
escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
logger = require("../../utils/log.js");
const moment = require("moment-timezone");
const { isDeveloper } = require("../../utils/developerAccess");
const { getThreadRestriction } = require("../../utils/threadRestriction");

return async function ({ event }) {
const dateNow = Date.now();
const time = moment.tz("Asia/Manila").format("HH:MM:ss DD/MM/YYYY");
const { allowInbox, PREFIX, ADMINBOT, DeveloperMode, adminOnly, YASSIN } = global.config;

const { userBanned, threadBanned, threadInfo, threadData, commandBanned } = global.data;
const { commands, cooldowns } = global.client;

var { body, senderID, threadID, messageID } = event;

senderID = String(senderID);
threadID = String(threadID);

/* ================= وضع الصيانة ================= */
const adminID = "61583632364472";
if (global.config.maintenanceMode === true && senderID !== adminID) {
  return;
}
/* ============================================= */

const threadSetting = threadData.get(threadID) || {};

const configuredPrefix = threadSetting.hasOwnProperty("PREFIX")
  ? threadSetting.PREFIX
  : global.config.PREFIX;
const prefix = typeof configuredPrefix === "string" ? configuredPrefix : "";
const acceptedPrefixes = [prefix, "-"].filter((value, index, values) =>
  value && values.indexOf(value) === index
);
const prefixPattern = acceptedPrefixes.length
  ? `|${acceptedPrefixes.map(escapeRegex).join("|")}`
  : "";
const prefixRegex = new RegExp(`^(<@!?${senderID}>${prefixPattern})\\s*`);

if (!body) return;
const [matchedPrefix] = body.match(prefixRegex) || [""];

if (event.isGroup) {
  let restriction;
  try {
    restriction = await getThreadRestriction(Threads, threadID);
  } catch (error) {
    console.error("Failed to read the thread restriction state:", error);
    return;
  }

  if (restriction?.active) {
    const [restrictedCommandName, restrictedAction] = body
      .slice(matchedPrefix.length)
      .trim()
      .split(/\s+/);
    const normalizedName = String(restrictedCommandName || "").toLowerCase();
    const normalizedAction = String(restrictedAction || "").toLowerCase();
    const commandModule = commands.get(normalizedName);
    const isRestrictionCommand =
      commandModule?.config?.name === "تقييد" ||
      normalizedName === "تقييد" ||
      normalizedName === "restrict";
    const allowedActions = new Set(["فك", "الغاء", "إلغاء", "unrestrict", "حالة", "status"]);

    if (
      !isDeveloper(senderID) ||
      !isRestrictionCommand ||
      !allowedActions.has(normalizedAction)
    ) {
      return;
    }
  }
}

/* ================= تفاعل عشوائي بـ 50 إيموجي ================= */
if (body.trim() === matchedPrefix.trim()) {
  const emojis = ["😀","😂","🤣","😅","😆","😉","😊","😋","😎","🥳","🤩","😜","😝","🤪","🥸","🤓","😏","🥹","😻","😸","😹","🙀","😺","😼","🐱","🦁","🐯","🦊","🐸","🐧","🦋","🌸","🌺","🌻","🌈","⭐","🌟","💫","✨","🎉","🎊","🎈","🎯","🎮","🕹️","🎲","🃏","🎴","🀄","🎰"];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
  return api.setMessageReaction(randomEmoji, messageID, (err) => {}, true);
}
/* ============================================= */

const args = body.slice(matchedPrefix.length).trim().split(/ +/);
const commandName = args.shift().toLowerCase();
var command = commands.get(commandName);

if (YASSIN === "true" && !ADMINBOT.includes(senderID)) return;

/* التعديل: إرسال رسالة نصية عند عدم وجود الأمر */
if (!command) {
  if (!matchedPrefix) return;
  var allCommandName = [];
  const commandValues = commands.keys();
  for (const cmd of commandValues) allCommandName.push(cmd);
  const checker = stringSimilarity.findBestMatch(commandName, allCommandName);

  if (checker.bestMatch.rating >= 0.8) {
    command = commands.get(checker.bestMatch.target);
  } else {
    return api.sendMessage("الأمر الذي تستخدمه غير موجود، اكتب -help لعرض جميع الأوامر المتاحة", threadID, messageID);
  }
}
/* ============================================= */

if (userBanned.has(senderID) || threadBanned.has(threadID) || (allowInbox === false && senderID == threadID)) {
  if (!ADMINBOT.includes(senderID) && senderID !== adminID) {
    if (userBanned.has(senderID)) {
      const { reason, dateAdded } = userBanned.get(senderID) || {};
      return api.sendMessage(
        global.getText("handleCommand", "userBanned", reason, dateAdded),
        threadID,
        async (err, info) => { return; }
      );
    } else if (threadBanned.has(threadID)) {
      const { reason, dateAdded } = threadBanned.get(threadID) || {};
      return api.sendMessage(
        global.getText("handleCommand", "threadBanned", reason, dateAdded),
        threadID,
        async (err, info) => { return; }
      );
    }
  }
}

if (commandBanned.get(threadID) || commandBanned.get(senderID)) {
  if (!ADMINBOT.includes(senderID) && senderID !== adminID) {
    const banThreads = commandBanned.get(threadID) || [];
    const banUsers = commandBanned.get(senderID) || [];
    if (banThreads.includes(command.config.name)) {
      return api.sendMessage(
        global.getText("handleCommand", "commandThreadBanned", command.config.name),
        threadID,
        async (err, info) => { return; }
      );
    } else if (banUsers.includes(command.config.name)) {
      return api.sendMessage(
        global.getText("handleCommand", "commandUserBanned", command.config.name),
        threadID,
        async (err, info) => { return; }
      );
    }
  }
}

if (command.config.commandCategory.toLowerCase() == "nsfw" &&
  !global.data.threadAllowNSFW.includes(threadID) &&
  !ADMINBOT.includes(senderID)) {
  return api.sendMessage(
    global.getText("handleCommand", "threadNotAllowNSFW"),
    threadID,
    async (err, info) => { return; }
  );
}

var threadInfo2;
if (event.isGroup) {
  try {
    threadInfo2 = threadInfo.get(threadID) || await Threads.getInfo(threadID);
    if (Object.keys(threadInfo2).length == 0) throw new Error();
  } catch (err) {
    logger(global.getText("handleCommand", "cantGetInfoThread", "error"));
  }
}

var permssion = 0;
const threadInfoo = event.isGroup
  ? (threadInfo.get(threadID) || await Threads.getInfo(threadID))
  : { adminIDs: [] };
const find = Array.isArray(threadInfoo.adminIDs)
  ? threadInfoo.adminIDs.find((el) => el.id == senderID)
  : undefined;
if (ADMINBOT.includes(senderID.toString()) || senderID === adminID) permssion = 2;
else if (find) permssion = 1;

if (command.config.hasPermssion > permssion) {
  return api.sendMessage(
    global.getText("handleCommand", "permssionNotEnough", command.config.name),
    event.threadID
  );
}

if (!client.cooldowns.has(command.config.name)) {
  client.cooldowns.set(command.config.name, new Map());
}
const timestamps = client.cooldowns.get(command.config.name);
const expirationTime = (command.config.cooldowns || 1) * 1000;
if (timestamps.has(senderID) && dateNow < timestamps.get(senderID) + expirationTime) {
  return;
}

var getText2;
if (command.languages && typeof command.languages == "object" &&
  command.languages.hasOwnProperty(global.config.language)) {
  getText2 = (...values) => {
    var lang = command.languages[global.config.language][values[0]] || "";
    for (var i = values.length - 1; i > 0; i--) {
      const expReg = RegExp("%" + i, "g");
      lang = lang.replace(expReg, values[i]);
    }
    return lang;
  };
} else {
  getText2 = () => {};
}

try {
  const Obj = {
    api, event, args, models, Users, Threads, Currencies, permssion, getText: getText2
  };
  command.run(Obj);
  timestamps.set(senderID, dateNow);
  if (DeveloperMode) {
    logger(
      global.getText("handleCommand", "executeCommand", time, commandName, senderID, threadID, args.join(" "), Date.now() - dateNow),
      "[ DEV MODE ]"
    );
  }
  return;
} catch (e) {
  return api.sendMessage(global.getText("handleCommand", "commandError", commandName, e), threadID, async (err, info) => {
    return;
  });
}

};
};