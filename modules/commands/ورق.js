const fs   = require('fs-extra');
const path = require('path');
const { createCanvas } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const RANK_VAL = { '2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,'J':11,'Q':12,'K':13,'A':14 };

function newDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push({r, s});
  return d.sort(() => Math.random() - 0.5);
}

function drawCard(ctx, x, y, card, small = false) {
  const W = small ? 80 : 130, H = small ? 110 : 180, r = 12;
  const isRed = card.s === '♥' || card.s === '♦';
  ctx.fillStyle = '#f5f5f5'; ctx.beginPath(); ctx.roundRect(x, y, W, H, r); ctx.fill();
  ctx.strokeStyle = '#888'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = isRed ? '#cc2222' : '#111';
  if (!small) {
    ctx.font = 'bold 36px Arial'; ctx.textAlign = 'left'; ctx.fillText(card.r, x+10, y+42);
    ctx.font = '34px Arial'; ctx.textAlign = 'center'; ctx.fillText(card.s, x+W/2, y+H/2+14);
    ctx.font = 'bold 36px Arial'; ctx.textAlign = 'right'; ctx.fillText(card.r, x+W-10, y+H-12);
  } else {
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'left'; ctx.fillText(card.r, x+6, y+26);
    ctx.font = '22px Arial'; ctx.textAlign = 'center'; ctx.fillText(card.s, x+W/2, y+H/2+8);
  }
}

async function buildImage({ current, prev, history, streak, bet, result, name }) {
  const W = 720, H = 380;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0,'#0a1a2a'); bg.addColorStop(1,'#1a2a0a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#44aaff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4,4,W-8,H-8,16); ctx.stroke();

  ctx.fillStyle = '#44aaff'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
  ctx.fillText('🃏  أعلى أم أقل؟  🃏', W/2, 42);

  // Previous small cards
  if (history.length > 0) {
    ctx.fillStyle = '#888'; ctx.font = '15px Arial'; ctx.textAlign = 'center';
    ctx.fillText('السابقة', W/2 - 260, 78);
    const show = history.slice(-4);
    show.forEach((c, i) => drawCard(ctx, 50 + i*95, 86, c, true));
  }

  // Current big card center
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center';
  ctx.fillText('الورقة الحالية', W/2, 78);
  drawCard(ctx, W/2 - 65, 88, current);

  // Streak
  ctx.fillStyle = streak > 0 ? '#ffd700' : '#888';
  ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`🔥 السلسلة: ${streak}`, W - 110, 140);

  // Result or prompt
  ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(50, 288); ctx.lineTo(W-50, 288); ctx.stroke();

  ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
  if (result === 'playing') {
    ctx.fillStyle = '#ffffff';
    ctx.fillText('اكتب:  أعلى  أو  أقل', W/2, 330);
  } else if (result === 'correct') {
    ctx.fillStyle = '#00ff88';
    ctx.fillText(`✅ صح! السلسلة ${streak}  •  +${Math.floor(bet*0.5*streak).toLocaleString()} $`, W/2, 320);
    ctx.fillStyle = '#aaa'; ctx.font = '18px Arial';
    ctx.fillText('اكتب: أعلى | أقل | وقف', W/2, 352);
  } else if (result === 'wrong') {
    ctx.fillStyle = '#ff4444'; ctx.fillText(`❌ غلط!  -${bet.toLocaleString()} $`, W/2, 330);
  } else if (result === 'stopped') {
    const earned = Math.floor(bet * 0.5 * streak);
    ctx.fillStyle = '#ffd700'; ctx.fillText(`🛑 وقفت بسلسلة ${streak}  +${earned.toLocaleString()} $`, W/2, 330);
  }

  ctx.fillStyle = '#555'; ctx.font = '16px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`${name}  •  رهان: ${bet.toLocaleString()} $`, W/2, 368);

  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "ورق",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "أعلى أم أقل؟ — خمّن الورقة القادمة",
  commandCategory: "ألعاب",
  usages: "ورق [مبلغ]",
  cooldowns: 5,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -ورق 100\nاخمن: أعلى أم أقل من الورقة الحالية', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  const existing = (global.client.handleReply || []).find(r => r.name === 'ورق' && r.author === senderID);
  if (existing) return api.sendMessage('⚠️ عندك لعبة شغّالة!', threadID, messageID);

  await Currencies.decreaseData(senderID, { money: bet });

  const deck    = newDeck();
  const current = deck.pop();
  const name    = await Users.getNameUser(senderID);

  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ current, prev: null, history: [], streak: 0, bet, result: 'playing', name });
    const imgPath = path.join(cacheDir, `hilow-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    const info = await new Promise(r => api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, (err, i) => { try { fs.unlinkSync(imgPath); } catch {}; r(i); }));

    global.client.handleReply.push({
      name: 'ورق', messageID: info.messageID, author: senderID,
      deck, current, history: [], streak: 0, bet, threadID,
    });
  } catch { api.sendMessage('❌ خطأ في تحميل اللعبة.', threadID, messageID); }
};

module.exports.handleReply = async function({ api, event, handleReply, Currencies, Users }) {
  const { threadID, senderID, body } = event;
  if (senderID !== handleReply.author) return;

  const action = body.trim();
  if (!['أعلى','أقل','وقف'].includes(action)) return;

  const { deck, current, history, bet } = handleReply;
  const name = await Users.getNameUser(senderID);

  const removeReply = () => {
    const idx = global.client.handleReply.indexOf(handleReply);
    if (idx !== -1) global.client.handleReply.splice(idx, 1);
  };

  // Stop
  if (action === 'وقف') {
    const earned = Math.floor(bet * 0.5 * handleReply.streak);
    if (earned > 0) await Currencies.increaseData(senderID, { money: earned });
    try {
      fs.ensureDirSync(cacheDir);
      const buf     = await buildImage({ current, prev: null, history, streak: handleReply.streak, bet, result: 'stopped', name });
      const imgPath = path.join(cacheDir, `hilow-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, () => { try { fs.unlinkSync(imgPath); } catch {} });
    } catch { api.sendMessage(`🛑 وقفت! ربحت ${Math.floor(bet*0.5*handleReply.streak).toLocaleString()} $`, threadID); }
    removeReply(); return;
  }

  const next = deck.pop();
  if (!next) { removeReply(); return api.sendMessage('انتهت الورق! اللعبة انتهت.', threadID); }

  const curVal  = RANK_VAL[current.r];
  const nextVal = RANK_VAL[next.r];
  const correct = (action === 'أعلى' && nextVal > curVal) || (action === 'أقل' && nextVal < curVal);

  history.push(current);
  handleReply.current = next;
  handleReply.history = history;

  if (correct) {
    handleReply.streak++;
    const bonus = Math.floor(bet * 0.5 * handleReply.streak);
    try {
      fs.ensureDirSync(cacheDir);
      const buf     = await buildImage({ current: next, prev: current, history, streak: handleReply.streak, bet, result: 'correct', name });
      const imgPath = path.join(cacheDir, `hilow-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      const info = await new Promise(r => api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, (err, i) => { try { fs.unlinkSync(imgPath); } catch {}; r(i); }));
      handleReply.messageID = info.messageID;
    } catch { api.sendMessage(`✅ صح! سلسلة ${handleReply.streak}`, threadID); }
  } else {
    try {
      fs.ensureDirSync(cacheDir);
      const buf     = await buildImage({ current: next, prev: current, history, streak: handleReply.streak, bet, result: 'wrong', name });
      const imgPath = path.join(cacheDir, `hilow-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, () => { try { fs.unlinkSync(imgPath); } catch {} });
    } catch { api.sendMessage(`❌ غلط! خسرت ${bet.toLocaleString()} $`, threadID); }
    removeReply();
  }
};
