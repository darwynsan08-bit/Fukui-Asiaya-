const Jimp = require("jimp");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "تعديل",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Ryuzaki Dev",
  description: "تعديل الصور بمواصفاتك",
  commandCategory: "صور",
  usages: "تعديل [تأثير] | رد على صورة",
  usePrefix: true,
  cooldowns: 5
};

const HELP_MSG =
`╭────────────────╮
  ⎔  تعديل الصور 🎨
╰────────────────╯

 ⊞ ◜ التأثيرات المتاحة ◞
 ├─▫ أبيض         ← أبيض وأسود
 ├─▫ عكس          ← عكس الألوان
 ├─▫ ضبابي        ← تمويه الصورة
 ├─▫ سطوع         ← زيادة السطوع
 ├─▫ تعتيم        ← تعتيم الصورة
 ├─▫ تباين        ← زيادة التباين
 ├─▫ حدة          ← تحسين الوضوح
 ├─▫ دوران        ← تدوير 90 درجة
 ├─▫ عكسي         ← قلب الصورة أفقياً
 ├─▫ تصغير        ← تصغير الحجم
 ╰─▫ دمج [لون]    ← دمج لون (أحمر/أزرق/أخضر)

 ⊞ ◜ طريقة الاستخدام ◞
 ╰─▫ رد على صورة + -تعديل [التأثير]

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`;

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID, messageReply } = event;

  if (!args[0]) return api.sendMessage(HELP_MSG, threadID, messageID);

  const effect = args[0].trim();

  let imageUrl = null;

  if (messageReply && messageReply.attachments && messageReply.attachments.length > 0) {
    const att = messageReply.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (att) imageUrl = att.url || att.previewUrl;
  }

  if (!imageUrl && event.attachments && event.attachments.length > 0) {
    const att = event.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (att) imageUrl = att.url || att.previewUrl;
  }

  if (!imageUrl) {
    return api.sendMessage(
`╭────────────────╮
  ⎔  خطأ ❌
╰────────────────╯
 ╰─▫ ارسل أو رد على صورة مع الأمر

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }

  api.sendMessage("⏳ جاري تعديل الصورة...", threadID, messageID);

  try {
    const resp = await axios.get(imageUrl, { responseType: "arraybuffer" });
    const buffer = Buffer.from(resp.data);
    const img = await Jimp.read(buffer);

    switch (effect) {
      case "أبيض":
      case "ابيض":
        img.greyscale();
        break;

      case "عكس":
        img.invert();
        break;

      case "ضبابي":
      case "ضباب":
        img.blur(8);
        break;

      case "سطوع":
        img.brightness(0.4);
        break;

      case "تعتيم":
        img.brightness(-0.4);
        break;

      case "تباين":
        img.contrast(0.5);
        break;

      case "حدة":
        img.contrast(0.3).quality(100);
        break;

      case "دوران":
      case "دوار":
        img.rotate(90);
        break;

      case "عكسي":
        img.flip(true, false);
        break;

      case "تصغير":
        img.resize(400, Jimp.AUTO);
        break;

      case "دمج": {
        const color = args[1] || "أحمر";
        if (color === "أحمر" || color === "احمر") {
          img.color([{ apply: "mix", params: [{ r: 255, g: 0, b: 0 }, 40] }]);
        } else if (color === "أزرق" || color === "ازرق") {
          img.color([{ apply: "mix", params: [{ r: 0, g: 0, b: 255 }, 40] }]);
        } else if (color === "أخضر" || color === "اخضر") {
          img.color([{ apply: "mix", params: [{ r: 0, g: 255, b: 0 }, 40] }]);
        } else {
          img.color([{ apply: "mix", params: [{ r: 255, g: 165, b: 0 }, 40] }]);
        }
        break;
      }

      default:
        return api.sendMessage(HELP_MSG, threadID, messageID);
    }

    const outPath = path.join(__dirname, `edit_${Date.now()}.png`);
    await img.writeAsync(outPath);

    await api.sendMessage(
      {
        body:
`╭────────────────╮
  ⎔  تم التعديل ✅
╰────────────────╯
 ╰─▫ التأثير: ${effect}

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`,
        attachment: fs.createReadStream(outPath)
      },
      threadID,
      () => { try { fs.unlinkSync(outPath); } catch(e) {} }
    );

  } catch (e) {
    console.error("[تعديل]", e.message);
    api.sendMessage(
`╭────────────────╮
  ⎔  فشل التعديل ❌
╰────────────────╯
 ╰─▫ ${e.message}

  ⎔────────────────⎔
   ⌬ ʀʏᴜᴢᴀᴋɪ ᴅᴇᴠᴇʟᴏᴘᴍᴇɴᴛ ⌬
  ⎔────────────────⎔`, threadID, messageID);
  }
};
