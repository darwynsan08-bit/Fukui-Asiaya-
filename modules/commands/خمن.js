const fs   = require('fs-extra');
const path = require('path');
const { createCanvas } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

async function buildImage({ guess, secret, hint, attempts, maxAttempts, win, name, bet, prize }) {
  const W = 720, H = 340;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a0a1a'); bg.addColorStop(1, '#0a1a2a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#44aaff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4, 4, W-8, H-8, 16); ctx.stroke();

  ctx.fillStyle = '#44aaff'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
  ctx.fillText('🔢  خمّن الرقم  🔢', W/2, 46);

  // Thermometer bar
  const progress = win ? 1 : Math.max(0, 1 - Math.abs(secret - guess) / 100);
  const barW = 560, barH = 28, barX = (W-barW)/2, barY = 75;
  ctx.fillStyle = '#222233'; ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 14); ctx.fill();
  const fillColor = win ? '#00ff88' : (hint === 'أعلى' ? '#ff6644' : '#4488ff');
  const fillW = Math.max(20, barW * progress);
  ctx.fillStyle = fillColor; ctx.beginPath(); ctx.roundRect(barX, barY, fillW, barH, 14); ctx.fill();

  // Big guess number
  const numColor = win ? '#00ff88' : (hint === 'ساخن جداً' || hint === 'ساخن' ? '#ff6644' : '#aaaacc');
  ctx.fillStyle = numColor; ctx.font = 'bold 90px Arial'; ctx.textAlign = 'center';
  ctx.fillText(String(win ? secret : guess), W/2, 210);

  // Hint text
  if (!win) {
    const arrows = hint === 'أعلى' ? '▲▲ أعلى ▲▲' : '▼▼ أقل ▼▼';
    ctx.fillStyle = hint === 'أعلى' ? '#ff8844' : '#44aaff';
    ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center';
    ctx.fillText(arrows, W/2, 248);
  }

  if (win) {
    const gl = ctx.createLinearGradient(0,255,0,295);
    gl.addColorStop(0,'#00ff88'); gl.addColorStop(1,'#00cc44');
    ctx.fillStyle = gl; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center';
    ctx.fillText(`🎯 صح! الرقم ${secret}  +${prize.toLocaleString()} $`, W/2, 280);
  }

  // Attempts meter
  ctx.fillStyle = '#555'; ctx.font = '18px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`المحاولات: ${attempts} / ${maxAttempts}`, W/2, 316);

  // Attempt dots
  const dotR = 7, dotY = 312, totalW = maxAttempts * 22;
  const dotStartX = (W - totalW) / 2;
  for (let i = 0; i < maxAttempts; i++) {
    ctx.beginPath();
    ctx.arc(dotStartX + i*22 + dotR, dotY - 20, dotR, 0, Math.PI*2);
    ctx.fillStyle = i < attempts ? '#44aaff' : '#333';
    ctx.fill();
  }

  return canvas.toBuffer('image/png');
}

async function buildRevealImage({ secret, name, win, bet, prize }) {
  const W = 720, H = 240;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');
  ctx.fillStyle = win ? '#0a1a0a' : '#1a0a0a'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = win ? '#00ff88' : '#ff4444'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4,4,W-8,H-8,16); ctx.stroke();
  ctx.fillStyle = win ? '#00ff88' : '#ff4444'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center';
  ctx.fillText(win ? `🎯 فزت! الرقم كان ${secret}` : `⏰ انتهت المحاولات! الرقم كان ${secret}`, W/2, 90);
  if (win) {
    ctx.fillStyle = '#ffd700'; ctx.font = 'bold 40px Arial';
    ctx.fillText(`+${prize.toLocaleString()} $`, W/2, 150);
  } else {
    ctx.fillStyle = '#ff6666'; ctx.font = 'bold 30px Arial';
    ctx.fillText(`خسرت ${bet.toLocaleString()} $`, W/2, 150);
  }
  ctx.fillStyle = '#888'; ctx.font = '18px Arial';
  ctx.fillText(name, W/2, 200);
  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "خمن",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "خمّن الرقم السري بين 1-100",
  commandCategory: "ألعاب",
  usages: "خمن [مبلغ]",
  cooldowns: 5,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -خمن 100\nبعدين تكتب رقمك بين 1 و 100', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  const existing = (global.client.handleReply || []).find(r => r.name === 'خمن' && r.author === senderID);
  if (existing) return api.sendMessage('⚠️ عندك لعبة شغّالة! اكتب رقمك.', threadID, messageID);

  await Currencies.decreaseData(senderID, { money: bet });

  const secret     = Math.floor(Math.random() * 100) + 1;
  const maxAttempts = 7;

  const sentMsg = await new Promise(r => api.sendMessage('🔢 ابدأ! خمّن رقماً بين 1 و 100\nعندك 7 محاولات', threadID, (err, info) => r(info)));

  global.client.handleReply.push({
    name: 'خمن',
    messageID: sentMsg.messageID,
    author: senderID,
    secret,
    attempts: 0,
    maxAttempts,
    bet,
    threadID,
  });
};

module.exports.handleReply = async function({ api, event, handleReply, Currencies, Users }) {
  const { threadID, senderID, body, messageID } = event;
  if (senderID !== handleReply.author) return;

  const guess = parseInt(body);
  if (isNaN(guess) || guess < 1 || guess > 100) return api.sendMessage('❌ اكتب رقماً بين 1 و 100', threadID, messageID);

  handleReply.attempts++;
  const { secret, attempts, maxAttempts, bet } = handleReply;
  const win   = guess === secret;
  const prize = win ? bet * 3 : 0;
  const hint  = guess < secret ? 'أعلى' : 'أقل';

  const name = await Users.getNameUser(senderID);

  if (win || attempts >= maxAttempts) {
    if (win) await Currencies.increaseData(senderID, { money: prize });
    try {
      fs.ensureDirSync(cacheDir);
      const buf     = await buildRevealImage({ secret, name, win, bet, prize });
      const imgPath = path.join(cacheDir, `guess-end-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID,
        () => { try { fs.unlinkSync(imgPath); } catch {} });
    } catch { api.sendMessage(win ? `🎯 فزت! +${prize} $` : `الرقم كان ${secret}`, threadID); }

    const idx = global.client.handleReply.indexOf(handleReply);
    if (idx !== -1) global.client.handleReply.splice(idx, 1);
    return;
  }

  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ guess, secret, hint, attempts, maxAttempts, win: false, name, bet, prize: 0 });
    const imgPath = path.join(cacheDir, `guess-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} });
  } catch { api.sendMessage(`${hint} | محاولة ${attempts}/${maxAttempts}`, threadID); }
};
