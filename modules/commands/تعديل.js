const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "تعديل",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "تعديل الصور بالذكاء الاصطناعي — صف ما تريد",
  commandCategory: "صور",
  usages: "تعديل [وصف التعديل]",
  usePrefix: true,
  cooldowns: 15
};

const HELP_MSG =
`╭────────────────╮
  ⎔  تعديل الصور 🎨
╰────────────────╯

 ⊞ ◜ طريقة الاستخدام ◞
 ╰─▫ اكتب -تعديل [وصف ما تريد]

 ⊞ ◜ أمثلة ◞
 ├─▫ -تعديل شخص يشرب شاي
 ├─▫ -تعديل امرأة بثوب أحمر
 ├─▫ -تعديل محارب ساموراي
 ├─▫ -تعديل بطل أنمي درع ذهبي
 ╰─▫ -تعديل قط يلعب بالكمبيوتر

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;

module.exports.run = async function({ api, event, args, Users }) {
  const { threadID, messageID, senderID, messageReply } = event;

  const prompt = args.join(" ").trim();
  if (!prompt) return api.sendMessage(HELP_MSG, threadID, messageID);

  const waiting = await api.sendMessage(
`╭────────────────╮
  ⎔  جاري التوليد 🎨
╰────────────────╯
 ╰─▫ الذكاء الاصطناعي يعمل...
 ╰─▫ "${prompt}"

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID);

  try {
    // بناء البرومبت — إذا في صورة مرسلة نذكرها في الوصف
    let fullPrompt = prompt;

    const hasReplyImage = messageReply
      && messageReply.attachments
      && messageReply.attachments.some(a => a.type === "photo" || a.type === "sticker");

    const hasDirectImage = event.attachments
      && event.attachments.some(a => a.type === "photo" || a.type === "sticker");

    if (hasReplyImage || hasDirectImage) {
      fullPrompt = `${prompt}, highly detailed, realistic, 4k quality`;
    }

    // توليد عبر Pollinations AI (مجاني بالكامل)
    const seed = Math.floor(Math.random() * 999999);
    const encodedPrompt = encodeURIComponent(fullPrompt);
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=768&seed=${seed}&model=flux&nologo=true&enhance=true`;

    const resp = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 60000,
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const outPath = path.join(__dirname, `ai_edit_${Date.now()}.jpg`);
    fs.writeFileSync(outPath, Buffer.from(resp.data));

    await api.sendMessage(
      {
        body:
`╭────────────────╮
  ⎔  تم التوليد ✅
╰────────────────╯
 ╰─▫ "${prompt}"

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch(e) {} }
    );

  } catch (e) {
    console.error("[تعديل AI]", e.message);
    api.sendMessage(
`╭────────────────╮
  ⎔  فشل التوليد ❌
╰────────────────╯
 ╰─▫ حاول مرة أخرى أو غير الوصف

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }
};
