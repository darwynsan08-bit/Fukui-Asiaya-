const fs       = require('fs-extra');
const path     = require('path');
const axios    = require('axios');
const { createCanvas, loadImage } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

const SYMS   = ['7','$','#','*','@','%','!','?'];
const COLORS = ['#ff4444','#ffd700','#44ff44','#4488ff','#ff44ff','#ff8844','#44ffff','#ffffff'];
const MULT   = { '777':15, '$$$':10, '###':7, '***':5, '@@@':4, '%%%':3, '!!!':3, '???':2 };

function drawReel(ctx, x, y, sym, color) {
  ctx.fillStyle = '#1e1e2e';
  ctx.beginPath();
  ctx.roundRect(x, y, 140, 140, 12);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 80px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(sym, x + 70, y + 105);
}

async function buildImage({ symbols, bet, win, prize, name, id }) {
  const W = 720, H = 360;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d0d1a');
  bg.addColorStop(1, '#1a0d2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4, 4, W-8, H-8, 16); ctx.stroke();

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 30px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('🎰  ماكينة الحظ  🎰', W/2, 48);

  const startX = (W - 460) / 2;
  for (let i = 0; i < 3; i++) {
    const idx = SYMS.indexOf(symbols[i]);
    drawReel(ctx, startX + i*160, 70, symbols[i], COLORS[idx >= 0 ? idx : 0]);
  }

  if (win) {
    const gl = ctx.createLinearGradient(0, 245, 0, 290);
    gl.addColorStop(0, '#00ff88');
    gl.addColorStop(1, '#00cc44');
    ctx.fillStyle = gl;
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`✨ فزت!  +${prize.toLocaleString()} $`, W/2, 268);
  } else {
    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`💸 خسرت  -${bet.toLocaleString()} $`, W/2, 268);
  }

  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(60, 290); ctx.lineTo(W-60, 290); ctx.stroke();

  ctx.fillStyle = '#aaaacc';
  ctx.font = '18px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${name}  •  رهان: ${bet.toLocaleString()} $`, W/2, 320);

  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "سلوت",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "ماكينة القمار — راهن واربح",
  commandCategory: "ألعاب",
  usages: "سلوت [مبلغ]",
  cooldowns: 5,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ ضع مبلغ رهان (أقل شيء 10 $)\nمثال: -سلوت 100', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  await Currencies.decreaseData(senderID, { money: bet });

  const symbols = [0,1,2].map(() => SYMS[Math.floor(Math.random() * SYMS.length)]);
  const key     = symbols.join('');
  const winKey  = Object.keys(MULT).find(k => key === k);
  const win     = !!winKey;
  const prize   = win ? bet * MULT[winKey] : 0;
  if (win) await Currencies.increaseData(senderID, { money: prize });

  const name = await Users.getNameUser(senderID);

  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ symbols, bet, win, prize, name });
    const imgPath = path.join(cacheDir, `slot-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} });
  } catch(err) {
    api.sendMessage(win ? `🎰 فزت ${prize} $!` : `🎰 خسرت ${bet} $`, threadID, messageID);
  }
};
