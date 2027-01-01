const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
  name: "يومي",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "احصل على مكافأتك اليومية",
  commandCategory: "اقتصاد",
  usages: "يومي",
  usePrefix: true,
  cooldowns: 5
};

const dailyPath = path.join(__dirname, 'cache', 'daily.json');
const cacheDir  = path.join(__dirname, 'cache');

// ── تحميل بيانات اليومي ──
function loadDaily() {
  try {
    if (!fs.existsSync(dailyPath)) return {};
    return JSON.parse(fs.readFileSync(dailyPath, 'utf-8'));
  } catch { return {}; }
}

// ── حفظ بيانات اليومي ──
function saveDaily(data) {
  try {
    fs.ensureDirSync(cacheDir);
    fs.writeFileSync(dailyPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch {}
}

// ── رسم دائرة للصورة ──
function drawCircleImage(ctx, img, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// ── بناء الكارد ──
async function buildDailyCard({ targetID, targetName, reward, xpReward, newBalance }) {
  const W = 700, H = 300;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // خلفية داكنة بنية
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#1a0d00');
  grad.addColorStop(0.5, '#2d1a00');
  grad.addColorStop(1, '#1a0d00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // إطار ذهبي
  ctx.strokeStyle = '#c8960c';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  // إطار داخلي رفيع
  ctx.strokeStyle = '#f6c90e';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  // ── صورة البروفايل ──
  let avatar = null;
  try {
    const avatarUrl = `https://graph.facebook.com/${targetID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const res = await axios.get(avatarUrl, { responseType: 'arraybuffer', timeout: 8000 });
    avatar = await loadImage(Buffer.from(res.data));
  } catch {}

  const avatarX = 120, avatarY = 150, avatarR = 85;

  // ضوء خلف الصورة
  const glowGrad = ctx.createRadialGradient(avatarX, avatarY, avatarR - 10, avatarX, avatarY, avatarR + 30);
  glowGrad.addColorStop(0, 'rgba(198, 150, 12, 0.4)');
  glowGrad.addColorStop(1, 'rgba(198, 150, 12, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarR + 30, 0, Math.PI * 2);
  ctx.fill();

  // حلقة ذهبية
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarR + 6, 0, Math.PI * 2);
  ctx.strokeStyle = '#f6c90e';
  ctx.lineWidth = 3;
  ctx.stroke();

  if (avatar) {
    drawCircleImage(ctx, avatar, avatarX, avatarY, avatarR);
  } else {
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
    ctx.fillStyle = '#2d1a00';
    ctx.fill();
  }

  // نقطة حمراء (زينة)
  ctx.beginPath();
  ctx.arc(avatarX + 60, avatarY - 70, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#e53e3e';
  ctx.fill();

  // ── الجانب الأيمن ──
  const rx = W - 35;

  // عنوان المكافأة اليومية
  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 26px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('🎁 المكافأة اليومية', rx, 58);

  // فاصل
  ctx.strokeStyle = '#c8960c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(240, 72);
  ctx.lineTo(rx, 72);
  ctx.stroke();

  // مرحباً
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px Arial';
  ctx.fillText(`مرحباً يا ${targetName} 👋`, rx, 103);

  // المبلغ الكبير
  ctx.fillStyle = '#48bb78';
  ctx.font = 'bold 52px Arial';
  ctx.fillText(`+ ${reward.toLocaleString()} $`, rx, 165);

  // XP
  ctx.fillStyle = '#a78bfa';
  ctx.font = 'bold 20px Arial';
  ctx.fillText(`🔮 + ${xpReward} XP`, rx, 200);

  // فاصل
  ctx.strokeStyle = '#c8960c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(240, 215);
  ctx.lineTo(rx, 215);
  ctx.stroke();

  // الرصيد الحالي
  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 18px Arial';
  ctx.fillText(`💰 رصيدك الآن: ${newBalance.toLocaleString()} $`, rx, 242);

  // تعال غداً
  ctx.fillStyle = '#a0aec0';
  ctx.font = '15px Arial';
  ctx.fillText('اعد غداً للحصول على المزيد 🌟', rx, 270);

  return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;

  // ── التحقق من اليومي ──
  const dailyData = loadDaily();
  const now = Date.now();
  const lastClaim = dailyData[senderID] || 0;
  const cooldown = 24 * 60 * 60 * 1000; // 24 ساعة

  if (now - lastClaim < cooldown) {
    const remaining = cooldown - (now - lastClaim);
    const hours   = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    return api.sendMessage(
      `⏳ لقد استلمت مكافأتك اليومية بالفعل!\nيمكنك العودة بعد: ${hours}س ${minutes}د ${seconds}ث`,
      threadID,
      messageID
    );
  }

  // ── المكافأة ──
  const reward   = Math.floor(Math.random() * 1000) + 500; // 500 - 1500
  const xpReward = Math.floor(Math.random() * 50)  + 75;  // 75  - 125

  // ── جلب البيانات ──
  let targetName = 'مستخدم';
  let newBalance = 0;
  try {
    targetName = await Users.getNameUser(senderID);
    const currData = await Currencies.getData(senderID);
    const oldBalance = currData?.money || 0;
    newBalance = oldBalance + reward;
    await Currencies.setData(senderID, { money: newBalance });
  } catch (err) {
    console.error('خطأ في تحديث الرصيد:', err.message);
  }

  // ── تحديث وقت اليومي ──
  dailyData[senderID] = now;
  saveDaily(dailyData);

  // ── بناء الكارد ──
  try {
    fs.ensureDirSync(cacheDir);

    const imgBuffer = await buildDailyCard({
      targetID: senderID,
      targetName,
      reward,
      xpReward,
      newBalance
    });

    const imgPath = path.join(cacheDir, `daily-${senderID}.png`);
    fs.writeFileSync(imgPath, imgBuffer);

    await api.sendMessage(
      { attachment: fs.createReadStream(imgPath) },
      threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} }
    );
  } catch (err) {
    console.error('خطأ في بناء كارد اليومي:', err.message);
    api.sendMessage(
      `✅ تم استلام مكافأتك اليومية!\n💰 + ${reward.toLocaleString()} $\n🔮 + ${xpReward} XP\n💵 رصيدك الآن: ${newBalance.toLocaleString()} $`,
      threadID,
      messageID
    );
  }
};