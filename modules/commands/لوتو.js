const fs   = require('fs-extra');
const path = require('path');
const { createCanvas } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');
const BALL_COLORS = ['#ff4444','#ff8800','#ffd700','#44cc44','#4488ff','#aa44ff'];

async function buildImage({ picks, drawn, matches, bet, prize, win, name }) {
  const W = 720, H = 380;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a0a1a'); bg.addColorStop(1, '#1a0a1a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#aa44ff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4, 4, W-8, H-8, 16); ctx.stroke();

  ctx.fillStyle = '#aa44ff'; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center';
  ctx.fillText('🎱  اليانصيب  🎱', W/2, 46);

  // --- السحب ---
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
  ctx.fillText('الأرقام المسحوبة', W/2, 85);

  for (let i = 0; i < 6; i++) {
    const bx = 60 + i * 102, by = 100;
    const isMatch = picks.includes(drawn[i]);
    ctx.beginPath(); ctx.arc(bx + 40, by + 40, 40, 0, Math.PI*2);
    const grad = ctx.createRadialGradient(bx+30, by+25, 5, bx+40, by+40, 40);
    grad.addColorStop(0, isMatch ? '#ffffff' : BALL_COLORS[i]);
    grad.addColorStop(1, isMatch ? BALL_COLORS[i] : '#333333');
    ctx.fillStyle = grad; ctx.fill();
    if (isMatch) { ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = isMatch ? '#111' : '#fff';
    ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
    ctx.fillText(String(drawn[i]), bx + 40, by + 52);
  }

  // --- اختياراتك ---
  ctx.fillStyle = '#aaaacc'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
  ctx.fillText('اختياراتك', W/2, 215);

  for (let i = 0; i < 6; i++) {
    const bx = 60 + i * 102, by = 228;
    const isMatch = drawn.includes(picks[i]);
    ctx.beginPath(); ctx.arc(bx + 40, by + 40, 38, 0, Math.PI*2);
    ctx.fillStyle = isMatch ? BALL_COLORS[i] : '#2a2a3a'; ctx.fill();
    ctx.strokeStyle = isMatch ? '#ffd700' : '#555'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = isMatch ? '#111' : '#888';
    ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center';
    ctx.fillText(String(picks[i]), bx + 40, by + 50);
  }

  // --- النتيجة ---
  ctx.strokeStyle = '#444'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(60, 320); ctx.lineTo(W-60, 320); ctx.stroke();

  ctx.font = 'bold 32px Arial'; ctx.textAlign = 'center';
  if (win) {
    const gl = ctx.createLinearGradient(0,330,0,370);
    gl.addColorStop(0,'#ffd700'); gl.addColorStop(1,'#ff8800');
    ctx.fillStyle = gl;
    ctx.fillText(`🎉 ${matches} أرقام صحيحة! +${prize.toLocaleString()} $`, W/2, 360);
  } else {
    ctx.fillStyle = '#888';
    ctx.fillText(`${matches} أرقام صحيحة  •  حظ أوفر`, W/2, 360);
  }

  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "لوتو",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "اليانصيب — اختر 6 أرقام وجرب حظك",
  commandCategory: "ألعاب",
  usages: "لوتو [مبلغ] [6 أرقام 1-49]",
  cooldowns: 10,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -لوتو 100 5 12 23 31 44 49', threadID, messageID);

  const nums = args.slice(1).map(Number).filter(n => n >= 1 && n <= 49);
  const unique = [...new Set(nums)];
  if (unique.length !== 6) return api.sendMessage('❌ أعطني 6 أرقام مختلفة بين 1 و 49\nمثال: -لوتو 100 5 12 23 31 44 49', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);
  await Currencies.decreaseData(senderID, { money: bet });

  const pool  = Array.from({length: 49}, (_, i) => i + 1);
  const drawn = pool.sort(() => Math.random() - 0.5).slice(0, 6).sort((a,b) => a-b);
  const matches = unique.filter(n => drawn.includes(n)).length;

  const PRIZES = { 6: 100, 5: 20, 4: 5, 3: 2 };
  const mult   = PRIZES[matches] || 0;
  const prize  = mult * bet;
  const win    = prize > 0;
  if (win) await Currencies.increaseData(senderID, { money: prize });

  const name = await Users.getNameUser(senderID);

  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ picks: unique.sort((a,b)=>a-b), drawn, matches, bet, prize, win, name });
    const imgPath = path.join(cacheDir, `lotto-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} });
  } catch(err) {
    api.sendMessage(win ? `🎱 ${matches} أرقام صحيحة، فزت ${prize} $!` : `🎱 ${matches} أرقام صحيحة، حاول مرة ثانية`, threadID, messageID);
  }
};
