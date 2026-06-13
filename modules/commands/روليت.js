const fs   = require('fs-extra');
const path = require('path');
const { createCanvas } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

const NUMBERS = [
  0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,
  5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26
];
const RED_NUMS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

function getColor(n) {
  if (n === 0) return '#00aa44';
  return RED_NUMS.includes(n) ? '#cc2222' : '#111111';
}
function getColorName(n) {
  if (n === 0) return 'أخضر';
  return RED_NUMS.includes(n) ? 'أحمر' : 'أسود';
}

async function buildImage({ result, betType, bet, win, prize, name }) {
  const W = 720, H = 360;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a1a0a');
  bg.addColorStop(1, '#1a0a0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#00cc44';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4, 4, W-8, H-8, 16); ctx.stroke();

  ctx.fillStyle = '#00cc44';
  ctx.font = 'bold 30px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('🎡  الروليت  🎡', W/2, 46);

  // Draw mini wheel segments
  const cx = 140, cy = 190, r = 100;
  const total = NUMBERS.length;
  for (let i = 0; i < total; i++) {
    const startAngle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const endAngle   = ((i + 1) / total) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = getColor(NUMBERS[i]);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  // Wheel border
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Result circle in center
  const resultColor = getColor(result);
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fillStyle = resultColor;
  ctx.fill();
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(String(result), cx, cy + 8);

  // Arrow pointer
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r - 8);
  ctx.lineTo(cx - 8, cy - r - 22);
  ctx.lineTo(cx + 8, cy - r - 22);
  ctx.closePath();
  ctx.fill();

  // Right side info
  const rx = W - 50;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('النتيجة:', rx, 110);

  const resColor = getColor(result);
  ctx.fillStyle = resColor === '#111111' ? '#aaaaaa' : resColor;
  ctx.font = 'bold 38px Arial';
  ctx.fillText(`${result}  ${getColorName(result)}`, rx, 158);

  ctx.fillStyle = '#888';
  ctx.font = '20px Arial';
  ctx.fillText(`رهانك: ${betType}`, rx, 200);

  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(280, 225); ctx.lineTo(rx, 225); ctx.stroke();

  if (win) {
    const gl = ctx.createLinearGradient(0, 240, 0, 280);
    gl.addColorStop(0, '#00ff88'); gl.addColorStop(1, '#00cc44');
    ctx.fillStyle = gl;
    ctx.font = 'bold 34px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`✨ فزت!  +${prize.toLocaleString()} $`, rx, 268);
  } else {
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 34px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`💸 خسرت  -${bet.toLocaleString()} $`, rx, 268);
  }

  ctx.fillStyle = '#aaaacc';
  ctx.font = '17px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${name}  •  رهان: ${bet.toLocaleString()} $`, W/2, 325);

  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "روليت",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "العب الروليت — راهن على لون أو رقم",
  commandCategory: "ألعاب",
  usages: "روليت [مبلغ] [أحمر|أسود|أخضر|رقم]",
  cooldowns: 5,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet     = parseInt(args[0]);
  const betType = (args[1] || '').trim();

  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -روليت 100 أحمر\nخيارات: أحمر | أسود | أخضر | رقم(0-36)', threadID, messageID);
  if (!betType) return api.sendMessage('❌ حدد نوع الرهان\nخيارات: أحمر | أسود | أخضر | رقم(0-36)', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  await Currencies.decreaseData(senderID, { money: bet });

  const result = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
  const rColor = getColorName(result);
  let win = false, multiplier = 1;

  const numBet = parseInt(betType);
  if (!isNaN(numBet) && numBet >= 0 && numBet <= 36) {
    win = result === numBet; multiplier = 35;
  } else if (betType === 'أحمر')  { win = rColor === 'أحمر';  multiplier = 2; }
  else if (betType === 'أسود')  { win = rColor === 'أسود';  multiplier = 2; }
  else if (betType === 'أخضر')  { win = rColor === 'أخضر'; multiplier = 14; }
  else return api.sendMessage('❌ خيارات: أحمر | أسود | أخضر | رقم(0-36)', threadID, messageID);

  const prize = win ? bet * multiplier : 0;
  if (win) await Currencies.increaseData(senderID, { money: prize });

  const name = await Users.getNameUser(senderID);

  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ result, betType, bet, win, prize, name });
    const imgPath = path.join(cacheDir, `roulette-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} });
  } catch(err) {
    api.sendMessage(win ? `🎡 فزت ${prize} $!` : `🎡 خسرت ${bet} $`, threadID, messageID);
  }
};
