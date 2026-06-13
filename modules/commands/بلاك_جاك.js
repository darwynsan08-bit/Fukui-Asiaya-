const fs   = require('fs-extra');
const path = require('path');
const { createCanvas } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function newDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ r, s });
  return deck.sort(() => Math.random() - 0.5);
}
function cardValue(card, total) {
  if (['J','Q','K'].includes(card.r)) return 10;
  if (card.r === 'A') return total + 11 > 21 ? 1 : 11;
  return parseInt(card.r);
}
function handTotal(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    if (c.r === 'A') { total += 11; aces++; }
    else if (['J','Q','K'].includes(c.r)) total += 10;
    else total += parseInt(c.r);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

function drawCard(ctx, x, y, card, faceDown = false) {
  const W = 80, H = 110, r = 10;
  ctx.fillStyle = faceDown ? '#1a3a6a' : '#f0f0f0';
  ctx.beginPath(); ctx.roundRect(x, y, W, H, r); ctx.fill();
  ctx.strokeStyle = faceDown ? '#4488cc' : '#888'; ctx.lineWidth = 2; ctx.stroke();

  if (!faceDown) {
    const isRed = card.s === '♥' || card.s === '♦';
    ctx.fillStyle = isRed ? '#cc2222' : '#111111';
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'left';
    ctx.fillText(card.r, x + 6, y + 25);
    ctx.font = '20px Arial'; ctx.textAlign = 'center';
    ctx.fillText(card.s, x + W/2, y + H/2 + 8);
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'right';
    ctx.fillText(card.r, x + W - 6, y + H - 8);
  } else {
    ctx.fillStyle = '#2255aa'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center';
    ctx.fillText('?', x + W/2, y + H/2 + 12);
  }
}

async function buildImage({ playerCards, dealerCards, playerTotal, dealerTotal, hideDealer, status, name, bet, prize }) {
  const W = 720, H = 400;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a2a0a'); bg.addColorStop(1, '#0a1a0a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#00aa44'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4,4,W-8,H-8,16); ctx.stroke();

  ctx.fillStyle = '#00aa44'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
  ctx.fillText('♠  بلاك جاك  ♥', W/2, 42);

  // Dealer
  ctx.fillStyle = '#aaaacc'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'right';
  ctx.fillText(hideDealer ? 'الكاسب: ?' : `الكاسب: ${dealerTotal}`, W - 50, 82);
  let dx = 50;
  for (let i = 0; i < dealerCards.length; i++) {
    drawCard(ctx, dx, 90, dealerCards[i], hideDealer && i === 1);
    dx += 92;
  }

  // Player
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'left';
  ctx.fillText(`أنت: ${playerTotal}`, 50, 240);
  let px = 50;
  for (const c of playerCards) { drawCard(ctx, px, 248, c); px += 92; }

  // Status
  ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(50, 378); ctx.lineTo(W-50, 378); ctx.stroke();

  ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center';
  if (status === 'playing') {
    ctx.fillStyle = '#ffffff'; ctx.fillText('✍️  اكتب: ضربة  أو  وقف', W/2, 370);
  } else if (status === 'win') {
    ctx.fillStyle = '#00ff88'; ctx.fillText(`🏆 فزت!  +${prize.toLocaleString()} $`, W/2, 370);
  } else if (status === 'blackjack') {
    ctx.fillStyle = '#ffd700'; ctx.fillText(`🃏 بلاك جاك!  +${prize.toLocaleString()} $`, W/2, 370);
  } else if (status === 'bust') {
    ctx.fillStyle = '#ff4444'; ctx.fillText(`💥 تجاوزت 21!  -${bet.toLocaleString()} $`, W/2, 370);
  } else if (status === 'lose') {
    ctx.fillStyle = '#ff4444'; ctx.fillText(`😞 الكاسب كسب!  -${bet.toLocaleString()} $`, W/2, 370);
  } else if (status === 'push') {
    ctx.fillStyle = '#ffd700'; ctx.fillText(`🤝 تعادل! رجع رهانك`, W/2, 370);
  }

  ctx.fillStyle = '#555'; ctx.font = '16px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`${name}  •  رهان: ${bet.toLocaleString()} $`, W/2, 395);

  return canvas.toBuffer('image/png');
}

async function sendImg(api, threadID, data) {
  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage(data);
    const imgPath = path.join(cacheDir, `bj-${data.name}.png`);
    fs.writeFileSync(imgPath, buf);
    return new Promise(resolve => {
      api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, (err, info) => {
        try { fs.unlinkSync(imgPath); } catch {}
        resolve(info);
      });
    });
  } catch { return null; }
}

module.exports.config = {
  name: "بلاك_جاك",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "العب بلاك جاك ضد الكاسب",
  commandCategory: "ألعاب",
  usages: "بلاك_جاك [مبلغ]",
  cooldowns: 5,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -بلاك_جاك 200', threadID, messageID);

  const userData = await Currencies.getData(senderID);
  if (!userData || userData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  const existing = (global.client.handleReply || []).find(r => r.name === 'بلاك_جاك' && r.author === senderID);
  if (existing) return api.sendMessage('⚠️ عندك لعبة شغّالة!', threadID, messageID);

  await Currencies.decreaseData(senderID, { money: bet });

  const deck        = newDeck();
  const playerCards = [deck.pop(), deck.pop()];
  const dealerCards = [deck.pop(), deck.pop()];
  const playerTotal = handTotal(playerCards);
  const dealerTotal = handTotal(dealerCards);
  const name        = await Users.getNameUser(senderID);

  // Blackjack check
  if (playerTotal === 21) {
    const prize = Math.floor(bet * 2.5);
    await Currencies.increaseData(senderID, { money: prize });
    await sendImg(api, threadID, { playerCards, dealerCards, playerTotal, dealerTotal, hideDealer: false, status: 'blackjack', name, bet, prize });
    return;
  }

  const info = await sendImg(api, threadID, { playerCards, dealerCards, playerTotal, dealerTotal: handTotal([dealerCards[0]]), hideDealer: true, status: 'playing', name, bet, prize: 0 });
  if (!info) return;

  global.client.handleReply.push({
    name: 'بلاك_جاك', messageID: info.messageID, author: senderID,
    deck, playerCards, dealerCards, bet, threadID,
  });
};

module.exports.handleReply = async function({ api, event, handleReply, Currencies, Users }) {
  const { threadID, senderID, body } = event;
  if (senderID !== handleReply.author) return;

  const action = body.trim().toLowerCase();
  if (!['ضربة', 'وقف'].includes(action)) return;

  let { deck, playerCards, dealerCards, bet } = handleReply;
  const name = await Users.getNameUser(senderID);

  if (action === 'ضربة') {
    playerCards.push(deck.pop());
    const pt = handTotal(playerCards);
    if (pt > 21) {
      await sendImg(api, threadID, { playerCards, dealerCards, playerTotal: pt, dealerTotal: handTotal(dealerCards), hideDealer: false, status: 'bust', name, bet, prize: 0 });
      const idx = global.client.handleReply.indexOf(handleReply);
      if (idx !== -1) global.client.handleReply.splice(idx, 1);
      return;
    }
    const info = await sendImg(api, threadID, { playerCards, dealerCards, playerTotal: pt, dealerTotal: handTotal([dealerCards[0]]), hideDealer: true, status: 'playing', name, bet, prize: 0 });
    if (info) handleReply.messageID = info.messageID;
    handleReply.playerCards = playerCards;
    return;
  }

  // Stand: dealer plays
  while (handTotal(dealerCards) < 17) dealerCards.push(deck.pop());
  const pt = handTotal(playerCards), dt = handTotal(dealerCards);
  let status, prize = 0;
  if (dt > 21 || pt > dt)      { status = 'win';  prize = bet * 2; }
  else if (pt === dt)           { status = 'push'; prize = bet; }
  else                          { status = 'lose'; }
  if (prize > 0) await Currencies.increaseData(senderID, { money: prize });

  await sendImg(api, threadID, { playerCards, dealerCards, playerTotal: pt, dealerTotal: dt, hideDealer: false, status, name, bet, prize });
  const idx = global.client.handleReply.indexOf(handleReply);
  if (idx !== -1) global.client.handleReply.splice(idx, 1);
};
