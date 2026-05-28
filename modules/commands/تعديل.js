const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "تعديل",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "توليد صور بالذكاء الاصطناعي — صف ما تريد",
  commandCategory: "صور",
  usages: "تعديل [وصف]",
  usePrefix: true,
  cooldowns: 15
};

const HELP_MSG =
`╭────────────────╮
  ⎔  توليد صور AI 🎨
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

// توليد عبر HuggingFace FLUX
async function generateWithHF(prompt, token) {
  const resp = await axios.post(
    "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
    { inputs: prompt },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      responseType: "arraybuffer",
      timeout: 90000
    }
  );
  return resp.data;
}

// توليد عبر Pollinations (احتياطي)
async function generateWithPollinations(prompt) {
  const seed = Math.floor(Math.random() * 999999);
  const encoded = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encoded}?width=768&height=768&seed=${seed}&model=flux&nologo=true&enhance=true`;
  const resp = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 60000,
    headers: { "User-Agent": "Mozilla/5.0" }
  });
  return resp.data;
}

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID } = event;

  const prompt = args.join(" ").trim();
  if (!prompt) return api.sendMessage(HELP_MSG, threadID, messageID);

  const hfToken = (global.config["تعديل"] || {}).HF_TOKEN || "";
  const useHF = hfToken && hfToken !== "ضع_مفتاحك_هنا";
  const apiName = useHF ? "FLUX (HuggingFace) ✨" : "Pollinations AI 🌸";

  await api.sendMessage(
`╭────────────────╮
  ⎔  جاري التوليد 🎨
╰────────────────╯
 ├─▫ النموذج : ${apiName}
 ╰─▫ الوصف   : "${prompt}"

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID);

  try {
    let imgData;

    if (useHF) {
      try {
        imgData = await generateWithHF(prompt, hfToken);
      } catch (hfErr) {
        console.error("[تعديل HF]", hfErr.message);
        // لو فشل HuggingFace نرجع للاحتياطي
        imgData = await generateWithPollinations(prompt);
      }
    } else {
      imgData = await generateWithPollinations(prompt);
    }

    const outPath = path.join(__dirname, `ai_img_${Date.now()}.jpg`);
    fs.writeFileSync(outPath, Buffer.from(imgData));

    await api.sendMessage(
      {
        body:
`╭────────────────╮
  ⎔  تم التوليد ✅
╰────────────────╯
 ├─▫ النموذج : ${apiName}
 ╰─▫ الوصف   : "${prompt}"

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
