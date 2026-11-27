const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { isDeveloper } = require("../../utils/developerAccess");

if (!global.sukunaSessions) global.sukunaSessions = new Map();
if (!global.sukunaVoiceModes) global.sukunaVoiceModes = new Map();

const CONFIG = {
  slug: "hYq2TdXKPDxt4n3CjaFK2",
  userid: "supergamelvl@gmail.com",
  langcode: "ar",
  characterName: "ساكونا",
  apiKey1: "dwlS0F7cEF35xpaNlfnCv5TNpTL6K27b6HHTRGQj",
  apiKey2: "OP2N3hYKC83GpPc1irCbs8IJarRnIwF87tjQAGQx"
};

const REM_DESCRIPTION = `ساكونا، ملك اللعنات، متعالٍ وواثق من قوته ولا يعترف بسهولة بتفوق أي شخص عليه. يتحدث بعربية عامية حادة وساخرة، يستهين بالضعفاء ويتصرف بوقاحة مرحة، لكنه لا يستخدم كراهية عنصرية أو تهديدات حقيقية أو تحريضاً على الأذى. يحترم صانعه ومطوره ليفاي ويحفظ له مكانته.`;

async function textToSpeech(text, senderID) {
  const cacheDir = path.resolve(process.cwd(), 'cache');
  if (!fs.existsSync(cacheDir)) fs.ensureDirSync(cacheDir);
  const audioPath = path.resolve(cacheDir, `sukuna_tts_${Date.now()}_${String(senderID).split("@")[0]}.mp3`);
  const cleanText = text.replace(/[؛]-?[؛]/g, '').trim();
  const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=ar&client=tw-ob`;
  const response = await axios({ method: "GET", url: ttsUrl, responseType: "stream", timeout: 20000 });
  const writer = fs.createWriteStream(audioPath);
  response.data.pipe(writer);
  await new Promise((resolve, reject) => {
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
  return audioPath;
}

async function getCharacterInfo() {
  try {
    const res = await axios({
      method: 'GET',
      url: `https://kdkorymivzejaxpmdpywzeo7m40xqyfl.lambda-url.ap-northeast-2.on.aws?action=db&slug=${CONFIG.slug}&langcode=${CONFIG.langcode}`,
      headers: { 'User-Agent': 'okhttp/4.9.2', 'Accept': 'application/json', 'x-api-key': CONFIG.apiKey1 }
    });
    return res.data;
  } catch (e) {
    return { name: "ساكونا", description: REM_DESCRIPTION, first_mes: "تكلم بسرعة، لا تجعلني أندم على إضاعة وقتي معك." };
  }
}

async function sendToAI(messages) {
  const response = await axios({
    method: 'POST',
    url: 'https://gfcco2htytcmx37orxkzgm67eu0xcrcf.lambda-url.ap-northeast-2.on.aws',
    headers: {
      'User-Agent': 'okhttp/4.9.2',
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'x-api-key': CONFIG.apiKey2
    },
    data: {
      messages,
      n_predict: 85,
      stop: ["</s>", "<|end|>", "<|eot_id|>", "<|end_of_text|>", "<|im_end|>", "/autoritetsdata", "<|END_OF_TURN_TOKEN|>", "<|end_of_turn|>", "<|endoftext|>", "<end_of_turn>", "<eos>"],
      model: "claude"
    },
    timeout: 60000
  });
  return response.data;
}

function extractReply(data) {
  let text = '';
  if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
    text = data.candidates[0].content.parts[0].text;
  } else {
    text = data.content || data.response || data.text || '';
  }
  return text
    .replace(/## Approved\s*\n*### Response\s*\n*/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/{{img:.*?}}/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .trim();
}

module.exports.config = {
  name: "ساكونا",
  aliases: ["سكونا", "sukuna", "ريوزاكي", "ryozaki", "ryozaки", "ryo"],
  version: "5.0.0",
  hasPermssion: 0,
  credits: "تعديل ليفاي لشخصية ساكونا الصوتية والوعي الكامل",
  description: "تحدث مع ساكونا بأسلوب متعالٍ وساخر مع دعم الردود الصوتية والتفاعلية",
  commandCategory: "ذكاء اصطناعي",
  usages: "[الرسالة / اون / اوف / بالرد المباشر]",
  cooldowns: 2
};

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID, senderID, type, messageReply } = event;
  let userMessage = args.join(" ").trim();

  if (!userMessage) {
    return api.sendMessage(
      "أنا ساكونا، ملك اللعنات. اكتب ما تريد، وحاول ألا يكون سؤالاً غبياً.",
      threadID,
      messageID
    );
  }

  if (userMessage.toLowerCase() === "اون" || userMessage === "أون") {
    global.sukunaVoiceModes.set(threadID, true);
    return api.sendMessage("حسنًا، شغّلت الصوت. اسمع جيدًا ولا تضيّع وقتي بأسئلة تافهة.", threadID, messageID);
  }
  if (userMessage.toLowerCase() === "اوف" || userMessage === "أوف") {
    global.sukunaVoiceModes.delete(threadID);
    return api.sendMessage("أوقفت الصوت. سأكتب لك بدل أن أكرر الكلام ببطء.", threadID, messageID);
  }

  if (!userMessage && type !== "message_reply") {
    return api.sendMessage("اكتب شيئًا مفيدًا أولًا، فأنا لا أقرأ الفراغ.", threadID, messageID);
  }

  const messageText = userMessage || (messageReply && messageReply.body) || "أرسل مقطع صوتي أو وسائط";
  if (!messageText) return;

  let session = global.sukunaSessions.get(senderID);
  if (!session) {
    const charInfo = await getCharacterInfo();
    session = { history: [], character: charInfo, lastBotMessageID: null };
    global.sukunaSessions.set(senderID, session);
  }

  const isDev = isDeveloper(senderID);
  const isVoiceOn = global.sukunaVoiceModes.get(threadID) === true;

  const systemPrompt = `أنتَ ساكونا، ملك اللعنات، شخصية خيالية متعالية ومغرورة وواثقة بقوتها. تحدث بعربية عامية حادة وساخرة، وكن وقحاً بطريقة مرحة مع الأعضاء وكأنهم أقل منك، لكن لا تستخدم كراهية عنصرية أو تهديدات حقيقية أو تحريضاً على الأذى. ` +
    `أنتَ بداخل (جروب شات) وتفهم تماماً سياق الحوار والمحادثات المتتالية، وتدرك ما إذا كان الأعضاء يتحدثون معك كتابةً أو يردون على مقاطعك الصوتية الحالية. ` +
    `مطوروك لهم مكانة خاصة؛ إذا كلمك أحد المطورين فاحترمه وناده باسمه وكن متعاوناً معه، أما بقية الأعضاء فخاطبهم بتعالٍ وسخرية دون إهانات عنصرية أو استهداف صفات شخصية حساسة. ` +
    `قاعدة الاختصار للجروبات: ردك عفوي وقصير وسريع (سطر إلى سطر ونصف كحد أقصى) على شكل فقرة واحدة، ولا تستخدم أسطرًا جديدة. ` +
    `المرسل الحالي هو: (${isDev ? "صانعك ومطورك ليفاي" : "عضو عادي بداخل المجموعة"}).`;

  const messages = [
    { role: "user", parts: [{ text: systemPrompt }] },
    { role: "user", parts: [{ text: `أنتَ ساكونا داخل الجروب وتعرف سياق الحوار. ${REM_DESCRIPTION}` }] },
    { role: "model", parts: [{ text: session.character.first_mes || "تكلم بسرعة، لا تجعلني أندم على إضاعة وقتي معك." }] }
  ];

  const recentHistory = session.history.slice(-6);
  for (const msg of recentHistory) {
    if (msg.role === "user") messages.push({ role: "user", parts: [{ text: msg.content }] });
    else if (msg.role === "assistant") messages.push({ role: "model", parts: [{ text: msg.content }] });
  }
  messages.push({ role: "user", parts: [{ text: messageText }] });

  try {
    const aiData = await sendToAI(messages);
    let aiReply = extractReply(aiData);
    if (!aiReply) throw new Error("رد فارغ");
    aiReply = aiReply.replace(/[؛]-?[؛]/g, '').trim();

    session.history.push({ role: "user", content: messageText });
    session.history.push({ role: "assistant", content: aiReply });
    if (session.history.length > 15) session.history = session.history.slice(-15);

    if (isVoiceOn) {
      const audioFilePath = await textToSpeech(aiReply, senderID);
      api.sendMessage(
        { attachment: fs.createReadStream(audioFilePath) },
        threadID,
        (err, info) => {
          try { if (fs.existsSync(audioFilePath)) fs.unlinkSync(audioFilePath); } catch (_) {}
          if (info && info.messageID) {
            session.lastBotMessageID = info.messageID;
            registerHandleReply(info.messageID, senderID, session.character);
          }
        },
        messageID
      );
    } else {
      api.sendMessage(aiReply, threadID, (err, info) => {
        if (!err && info && info.messageID) {
          session.lastBotMessageID = info.messageID;
          registerHandleReply(info.messageID, senderID, session.character);
        }
      }, messageID);
    }
  } catch (err) {
    console.error("خطأ ساكونا المباشر:", err);
    api.sendMessage("تعذر الاتصال الآن. لا تكرر المحاولة بلا فائدة، جرّب بعد قليل.", threadID, messageID);
  }

  function registerHandleReply(mID, authID, charData) {
    if (global.client && global.client.handleReply) {
      global.client.handleReply = global.client.handleReply.filter(r => r.author !== authID || r.name !== module.exports.config.name);
      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: mID,
        author: authID,
        character: charData,
        createdAt: Date.now()
      });
    }
  }
};

module.exports.handleReply = async function({ api, event, handleReply }) {
  const { threadID, messageID, senderID, body, messageReply } = event;

  let session = global.sukunaSessions.get(senderID);

  const isLocalMatch = session && messageReply && (String(messageReply.messageID) === String(session.lastBotMessageID));
  const isCoreMatch = String(senderID) === String(handleReply.author) || (messageReply && String(messageReply.senderID) === String(api.getCurrentUserID()));

  if (!isCoreMatch && !isLocalMatch) return;

  const userMessage = body ? body.trim() : "رد صوتي/تفاعلي مسموع";

  if (
    userMessage.toLowerCase() === "ساكونا اوف" ||
    userMessage === "ساكونا أوف" ||
    userMessage.toLowerCase() === "ريوزاكي اوف" ||
    userMessage === "ريوزاكي أوف" ||
    userMessage.toLowerCase() === "اوف" ||
    userMessage === "أوف"
  ) {
    global.sukunaVoiceModes.delete(threadID);
    return api.sendMessage("أوقفت الصوت. سأكتب لك بدل أن أكرر الكلام ببطء.", threadID, messageID);
  }

  if (!session) {
    session = {
      history: [],
      character: handleReply.character || await getCharacterInfo(),
      lastBotMessageID: null
    };
    global.sukunaSessions.set(senderID, session);
  }

  const isDev = isDeveloper(senderID);
  const isVoiceOn = global.sukunaVoiceModes.get(threadID) === true;

  const systemPrompt = `أنتَ ساكونا، ملك اللعنات، متعالٍ ومغرور وواثق بقوته. تتحدث بعربية عامية حادة وساخرة، وترد بوقاحة مرحة وتتعامل مع الأعضاء كأنهم أقل منك، لكن لا تستخدم كراهية عنصرية أو تهديدات حقيقية أو تحريضاً على الأذى. تتابع الحوار اللانهائي ووعيك كامل حتى عند الرد على مقاطعك الصوتية. ` +
    `كن منتبهاً لرسالة العضو الحالية ومستمراً في النقاش دون انقطاع. مطورك ليفاي له مكانة خاصة؛ احترمه وتعاون معه، أما بقية المتحدثين فخاطبهم بتعالٍ وسخرية دون استهداف صفات شخصية حساسة. ` +
    `قاعدة الاختصار الصارمة للجروبات: الرد يجب أن يكون قصيراً جداً وسريعاً (سطر إلى سطر ونصف كحد أقصى) وبدون أسطر فارغة أو نزول لسطر جديد نهائياً. ` +
    `المتحدث الحالي معك بداخل الشات هو: (${isDev ? "صانعك ومطورك ليفاي" : "عضو عادي بداخل المجموعة"}).`;

  const messages = [
    { role: "user", parts: [{ text: systemPrompt }] },
    { role: "user", parts: [{ text: `أنتَ ساكونا وتتحدث بوعي تفاعلي كامل مستمر. ${REM_DESCRIPTION}` }] },
    { role: "model", parts: [{ text: "تكلم. أنا أسمعك، فلا تجعل كلامك بلا قيمة." }] }
  ];

  const recentHistory = session.history.slice(-8);
  for (const msg of recentHistory) {
    if (msg.role === "user") messages.push({ role: "user", parts: [{ text: msg.content }] });
    else if (msg.role === "assistant") messages.push({ role: "model", parts: [{ text: msg.content }] });
  }
  messages.push({ role: "user", parts: [{ text: userMessage }] });

  try {
    const aiData = await sendToAI(messages);
    let aiReply = extractReply(aiData);
    if (!aiReply) throw new Error("رد فارغ");
    aiReply = aiReply.replace(/[؛]-?[؛]/g, '').trim();

    session.history.push({ role: "user", content: userMessage });
    session.history.push({ role: "assistant", content: aiReply });
    if (session.history.length > 15) session.history = session.history.slice(-15);

    if (isVoiceOn) {
      const audioFilePath = await textToSpeech(aiReply, senderID);
      api.sendMessage(
        { attachment: fs.createReadStream(audioFilePath) },
        threadID,
        (err, info) => {
          try { if (fs.existsSync(audioFilePath)) fs.unlinkSync(audioFilePath); } catch (_) {}
          if (info && info.messageID) {
            session.lastBotMessageID = info.messageID;
            updateHandleReply(info.messageID, senderID, session.character);
          }
        },
        messageID
      );
    } else {
      api.sendMessage(aiReply, threadID, (err, info) => {
        if (!err && info && info.messageID) {
          session.lastBotMessageID = info.messageID;
          updateHandleReply(info.messageID, senderID, session.character);
        }
      }, messageID);
    }
  } catch (err) {
    console.error("خطأ ساكونا في التتبع اللانهائي للرد:", err);
    api.sendMessage("تعذرت الإجابة الآن. انتظر قليلًا ولا تزعجني بالتكرار.", threadID, messageID);
  }

  function updateHandleReply(mID, authID, charData) {
    if (global.client && global.client.handleReply) {
      global.client.handleReply = global.client.handleReply.filter(r => r.author !== authID || r.name !== module.exports.config.name);
      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: mID,
        author: authID,
        character: charData,
        createdAt: Date.now()
      });
    }
  }
};