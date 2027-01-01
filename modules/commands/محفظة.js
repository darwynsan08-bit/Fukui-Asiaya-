const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
  name: "محفظة",
  version: "2.0.0",
  hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "عرض رصيدك ومحفظتك مع البوت",
  commandCategory: "اقتصاد",
  usages: "محفظة [@تاغ]",
  usePrefix: true,
  cooldowns: 5
};

const bankPath  = path.join(__dirname, 'بنك', 'banking', 'banking.json');
const xpPath    = path.join(__dirname, '..', '..', 'data', 'xp.json');
const cacheDir  = path.join(__dirname, 'cache');

// ── معرف المطور ──
const DEV_ID = '61570782968645';

function loadJson(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {};
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch { return {}; }
}

function getRank(money) {
  if (money === Infinity) return "مطور 👑";
  if (money >= 100000) return "أسطوري";
  if (money >= 50000)  return "ذهبي";
  if (money >= 20000)  return "فضي";
  if (money >= 5000)   return "برونزي";
  if (money >= 1000)   return "مبتدئ";
  return "مبتدئ";
}

function drawCircleImage(ctx, img, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

async function buildCard({ targetID, targetName, wallet, bank, xp, level, debt }) {
  const W = 700, H = 300;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // ── خلفية ──
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, W, H);

  // ── إطار أصفر ──
  ctx.strokeStyle = '#f6c90e';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  // ── صورة البروفايل ──
  let avatar = null;
  try {
    const avatarUrl = `https://graph.facebook.com/${targetID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const res = await axios.get(avatarUrl, { responseType: 'arraybuffer', timeout: 8000 });
    avatar = await loadImage(Buffer.from(res.data));
  } catch {}

  const avatarX = 110, avatarY = 150, avatarR = 90;

  // حلقة صفراء
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarR + 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#f6c90e';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (avatar) {
    drawCircleImage(ctx, avatar, avatarX, avatarY, avatarR);
  } else {
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
    ctx.fillStyle = '#2d3748';
    ctx.fill();
  }

  // ── الجانب الأيمن ──
  const rx = W - 30;

  // عنوان
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('البنك المركزي 🏦', rx, 60);

  // فاصل
  ctx.strokeStyle = '#f6c90e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(240, 75);
  ctx.lineTo(rx, 75);
  ctx.stroke();

  // المحفظة
  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 22px Arial';
  const walletDisplay = wallet === Infinity ? '∞ غير محدود' : wallet.toLocaleString();
  ctx.fillText(`$ المحفظة: ${walletDisplay}`, rx, 115);

  // البنك
  ctx.fillStyle = '#60a5fa';
  ctx.font = 'bold 20px Arial';
  const bankDisplay = bank === Infinity ? '∞ غير محدود' : bank.toLocaleString();
  ctx.fillText(`$ البنك: ${bankDisplay}`, rx, 150);

  // الديون
  ctx.fillStyle = '#a0aec0';
  ctx.font = '17px Arial';
  ctx.fillText(`الديون: ${debt > 0 ? debt.toLocaleString() + ' $' : 'لا يوجد'}`, rx, 182);

  // الرتبة
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px Arial';
  ctx.fillText(`🏅 الرتبة: ${getRank(wallet)}`, rx, 215);

  // XP والمستوى
  ctx.fillStyle = '#a0aec0';
  ctx.font = '16px Arial';
  ctx.fillText(`XP: ${xp} | المستوى: ${level}`, rx, 245);

  // ── الاسم والـ ID في الأسفل ──
  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'center';

  const idStr = String(targetID);
  const idGroups = idStr.match(/.{1,4}/g)?.join('  ') || idStr;
  ctx.fillText(`${idGroups}     ${targetName.toUpperCase()}`, W / 2 + 40, H - 20);

  return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID, mentions } = event;

  let targetID   = senderID;
  let targetName = await Users.getNameUser(senderID);

  if (Object.keys(mentions).length > 0) {
    targetID   = Object.keys(mentions)[0];
    targetName = mentions[targetID].replace('@', '');
  }

  // ── المحفظة ──
  let wallet = 0;
  try {
    if (targetID === DEV_ID) {
      wallet = Infinity;
    } else {
      const currData = await Currencies.getData(targetID);
      wallet = currData?.money || 0;
    }
  } catch {}

  // ── البنك ──
  let bank = 0;
  try {
    if (targetID === DEV_ID) {
      bank = Infinity;
    } else {
      const bankData = JSON.parse(fs.readFileSync(bankPath, 'utf-8'));
      const bankUser = bankData.find(u => u.senderID === targetID);
      bank = bankUser?.money || 0;
    }
  } catch {}

  // ── XP والمستوى ──
  const xpData = loadJson(xpPath);
  const xpInfo = xpData[targetID] || { xp: 0, level: 1 };
  const xp     = xpInfo.xp    || 0;
  const level  = xpInfo.level || 1;

  try {
    fs.ensureDirSync(cacheDir);

    const imgBuffer = await buildCard({
      targetID,
      targetName,
      wallet,
      bank,
      xp,
      level,
      debt: 0,
    });

    const imgPath = path.join(cacheDir, `wallet-${targetID}.png`);
    fs.writeFileSync(imgPath, imgBuffer);

    await api.sendMessage(
      { attachment: fs.createReadStream(imgPath) },
      threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} }
    );
  } catch (err) {
    console.error('خطأ في بناء المحفظة:', err.message);
    api.sendMessage('حدث خطأ أثناء تحميل المحفظة، حاول مرة أخرى.', threadID, messageID);
  }
};