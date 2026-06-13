let Aki;
try { Aki = require('akinator-api').Aki; } catch { Aki = null; }

module.exports.config = {
  name: "اكيناتور",
  version: "2.5.0",
  hasPermssion: 0,
  credits: "Abdou - Rio System",
  description: "لعبة قارئ الأفكار - خمن الشخصية",
  usages: "اكيناتور",
  commandCategory: "العاب",
  cooldowns: 5
};

const sessions = new Map();

module.exports.handleReply = async function ({ api, event, handleReply }) {
  const { threadID, messageID, senderID, body } = event;
  if (senderID !== handleReply.author) return;

  const aki = sessions.get(senderID);
  if (!aki) return;

  const input = body.trim();
  let answer;
  if      (input == "0" || input == "نعم")            answer = 0;
  else if (input == "1" || input == "لا")             answer = 1;
  else if (input == "2" || input == "لا اعلم" || input == "لا أعلم") answer = 2;
  else if (input == "3" || input == "من الممكن")      answer = 3;
  else if (input == "4" || input == "من المستبعد")    answer = 4;
  else if (input == "5" || input == "رجوع") {
    await aki.back();
    api.unsendMessage(handleReply.messageID);
    return sendQuestion(api, event, aki);
  } else {
    return api.sendMessage("أجب برقم من 0 إلى 5 أو الكلمة المناسبة.", threadID, messageID);
  }

  try {
    api.unsendMessage(handleReply.messageID);
    await aki.step(answer);

    if (aki.progress >= 85 || aki.currentStep >= 79) {
      await aki.win();
      const result = aki.answers[0];

      const winMsg =
`🧞 الاكيناتور - النتيجة

قرأت أفكارك!

الشخصية: ${result.name}
الوصف: ${result.description}

تم التخمين في ${aki.currentStep} سؤال.

ᎪᏆᎾ ᏴᎾᎢ`;

      sessions.delete(senderID);

      try {
        const axios = require('axios');
        const imgRes = await axios.get(result.absolute_picture_path, { responseType: 'stream', timeout: 8000 });
        return api.sendMessage({ body: winMsg, attachment: imgRes.data }, threadID);
      } catch {
        return api.sendMessage(winMsg, threadID);
      }
    }

    sendQuestion(api, event, aki);

  } catch (e) {
    sessions.delete(senderID);
    api.sendMessage("انقطع الاتصال، حاول مجدداً.", threadID);
  }
};

module.exports.run = async function ({ api, event }) {
  const { threadID, messageID, senderID } = event;

  if (!Aki)
    return api.sendMessage("خدمة الاكيناتور غير متاحة حالياً.", threadID, messageID);

  api.sendMessage("🔮 جاري تشغيل قارئ الأفكار...", threadID, messageID);

  try {
    const aki = new Aki({ region: 'ar' });
    await aki.start();
    sessions.set(senderID, aki);
    sendQuestion(api, event, aki);
  } catch (e) {
    api.sendMessage("تعذر الاتصال حالياً، حاول مرة أخرى.", threadID, messageID);
  }
};

async function sendQuestion(api, event, aki) {
  const qMsg =
`🔮 الاكيناتور

السؤال ${aki.currentStep + 1}:
${aki.question}

0 - نعم
1 - لا
2 - لا أعلم
3 - من الممكن
4 - من المستبعد
5 - رجوع

التقدم: ${Math.floor(aki.progress)}%

ᎪᏆᎾ ᏴᎾᎢ`;

  return api.sendMessage(qMsg, event.threadID, (err, info) => {
    global.client.handleReply.push({
      name: "اكيناتور",
      messageID: info.messageID,
      author: event.senderID
    });
  });
}
