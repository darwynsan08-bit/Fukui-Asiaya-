const fs   = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');

function drawCircleImage(ctx, img, x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.clip();
  ctx.drawImage(img, x-r, y-r, r*2, r*2); ctx.restore();
}
function drawHpBar(ctx, x, y, w, h, pct, color) {
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h/2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, Math.max(8, w*pct), h, h/2); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.stroke();
}
async function getAvatar(id) {
  try {
    const url = `https://graph.facebook.com/${id}/picture?width=200&height=200&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
    return await loadImage(Buffer.from(res.data));
  } catch { return null; }
}

async function buildImage({ p1, p2, p1hp, p2hp, p1maxhp, p2maxhp, log, round, status }) {
  const W = 720, H = 420;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1a0a0a'); bg.addColorStop(1, '#0a0a1a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#cc2222'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(4,4,W-8,H-8,16); ctx.stroke();

  ctx.fillStyle = '#cc2222'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`⚔️  صراع  —  الجولة ${round}  ⚔️`, W/2, 42);

  // Player 1 (left)
  const av1 = await getAvatar(p1.id);
  if (av1) drawCircleImage(ctx, av1, 120, 150, 75);
  else { ctx.beginPath(); ctx.arc(120,150,75,0,Math.PI*2); ctx.fillStyle='#2a2a3a'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(120,150,78,0,Math.PI*2);
  ctx.strokeStyle='#cc4444'; ctx.lineWidth=3; ctx.stroke();

  ctx.fillStyle='#ffffff'; ctx.font='bold 18px Arial'; ctx.textAlign='center';
  ctx.fillText(p1.name.substring(0,14), 120, 245);
  drawHpBar(ctx, 35, 260, 170, 18, p1hp/p1maxhp, p1hp > p1maxhp*0.5 ? '#44cc44' : p1hp > p1maxhp*0.2 ? '#ffaa00' : '#cc2222');
  ctx.fillStyle='#aaa'; ctx.font='14px Arial'; ctx.textAlign='center';
  ctx.fillText(`${p1hp} / ${p1maxhp}`, 120, 292);

  // VS
  ctx.fillStyle='#ffd700'; ctx.font='bold 44px Arial'; ctx.textAlign='center';
  ctx.fillText('VS', W/2, 175);
  ctx.fillStyle='#555'; ctx.font='14px Arial';
  ctx.fillText(`رهان: ${p1.bet.toLocaleString()} $`, W/2, 210);

  // Player 2 (right)
  const av2 = await getAvatar(p2.id);
  if (av2) drawCircleImage(ctx, av2, W-120, 150, 75);
  else { ctx.beginPath(); ctx.arc(W-120,150,75,0,Math.PI*2); ctx.fillStyle='#2a2a3a'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(W-120,150,78,0,Math.PI*2);
  ctx.strokeStyle='#4444cc'; ctx.lineWidth=3; ctx.stroke();

  ctx.fillStyle='#ffffff'; ctx.font='bold 18px Arial'; ctx.textAlign='center';
  ctx.fillText(p2.name.substring(0,14), W-120, 245);
  drawHpBar(ctx, W-205, 260, 170, 18, p2hp/p2maxhp, p2hp > p2maxhp*0.5 ? '#4444cc' : p2hp > p2maxhp*0.2 ? '#8844ff' : '#cc2222');
  ctx.fillStyle='#aaa'; ctx.font='14px Arial'; ctx.textAlign='center';
  ctx.fillText(`${p2hp} / ${p2maxhp}`, W-120, 292);

  // Battle log
  ctx.fillStyle='#1e1e2e'; ctx.beginPath(); ctx.roundRect(40,308,W-80,80,10); ctx.fill();
  ctx.strokeStyle='#444'; ctx.lineWidth=1; ctx.stroke();
  ctx.fillStyle='#ddd'; ctx.font='17px Arial'; ctx.textAlign='center';
  const lines = log.slice(-3);
  lines.forEach((l,i) => { ctx.fillStyle = i===lines.length-1?'#ffffff':'#888'; ctx.fillText(l, W/2, 330+i*22); });

  // Status
  if (status !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffd700'; ctx.font='bold 40px Arial'; ctx.textAlign='center';
    ctx.fillText(status, W/2, H/2+14);
  }

  return canvas.toBuffer('image/png');
}

module.exports.config = {
  name: "صراع",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "ᎪᏆᎾ ᏴᎾᎢ",
  description: "تحدّ شخصاً آخر في صراع",
  commandCategory: "ألعاب",
  usages: "صراع [مبلغ] @شخص",
  cooldowns: 10,
};

module.exports.run = async function({ api, event, args, Currencies, Users }) {
  if (!global.client.battlePending) global.client.battlePending = new Map();
  const { threadID, messageID, senderID, mentions } = event;
  const bet = parseInt(args[0]);
  if (!bet || bet < 10) return api.sendMessage('❌ مثال: -صراع 200 @شخص', threadID, messageID);
  if (Object.keys(mentions).length === 0) return api.sendMessage('❌ تاغ الخصم', threadID, messageID);

  const oppID = Object.keys(mentions)[0];
  if (oppID === senderID) return api.sendMessage('❌ ما تقدر تتحارب مع نفسك!', threadID, messageID);

  const [myData, oppData] = await Promise.all([Currencies.getData(senderID), Currencies.getData(oppID)]);
  if (!myData || myData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID, messageID);

  const myName  = await Users.getNameUser(senderID);
  const oppName = mentions[oppID].replace('@','') || await Users.getNameUser(oppID);

  const sentMsg = await new Promise(r => api.sendMessage(
    `⚔️ ${myName} يتحداك يا ${oppName} برهان ${bet.toLocaleString()} $!\nاكتب قبول أو رفض`,
    threadID, (err, info) => r(info)
  ));

  global.client.handleReply.push({
    name: 'صراع', messageID: sentMsg.messageID, author: oppID,
    challengerID: senderID, challengerName: myName,
    oppName, bet, threadID,
  });
};

module.exports.handleReply = async function({ api, event, handleReply, Currencies, Users }) {
  const { threadID, senderID, body } = event;
  if (senderID !== handleReply.author) return;

  const ans = body.trim();
  if (!['قبول','رفض'].includes(ans)) return;

  const idx = global.client.handleReply.indexOf(handleReply);
  if (idx !== -1) global.client.handleReply.splice(idx, 1);

  if (ans === 'رفض') return api.sendMessage(`❌ ${handleReply.oppName} رفض التحدي.`, threadID);

  const { challengerID, challengerName, oppName, bet } = handleReply;
  const oppID = senderID;

  const [myData, oppData] = await Promise.all([Currencies.getData(challengerID), Currencies.getData(oppID)]);
  if (!myData || myData.money < bet) return api.sendMessage('❌ المتحدي ما عنده فلوس كافية!', threadID);
  if (!oppData || oppData.money < bet) return api.sendMessage('❌ ما عندك فلوس كافية!', threadID);

  await Promise.all([
    Currencies.decreaseData(challengerID, { money: bet }),
    Currencies.decreaseData(oppID,         { money: bet }),
  ]);

  const HP = 100;
  let p1hp = HP, p2hp = HP;
  const log  = [];
  let round  = 1;

  const p1 = { id: challengerID, name: challengerName, bet };
  const p2 = { id: oppID,        name: oppName,        bet };

  while (p1hp > 0 && p2hp > 0 && round <= 10) {
    const dmg1 = Math.floor(Math.random() * 25) + 5;
    const dmg2 = Math.floor(Math.random() * 25) + 5;
    p2hp = Math.max(0, p2hp - dmg1);
    p1hp = Math.max(0, p1hp - dmg2);
    log.push(`🗡️ ${challengerName.split(' ')[0]} -${dmg1}  |  ${oppName.split(' ')[0]} -${dmg2}`);
    round++;
  }

  const winner   = p1hp >= p2hp ? challengerID : oppID;
  const loser    = winner === challengerID ? oppID : challengerID;
  const winName  = winner === challengerID ? challengerName : oppName;
  const prize    = bet * 2;
  await Currencies.increaseData(winner, { money: prize });

  log.push(`🏆 ${winName} فاز!`);
  try {
    fs.ensureDirSync(cacheDir);
    const buf     = await buildImage({ p1, p2, p1hp, p2hp, p1maxhp: HP, p2maxhp: HP, log, round, status: `🏆 ${winName} فاز! +${prize.toLocaleString()} $` });
    const imgPath = path.join(cacheDir, `battle-${challengerID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage({ attachment: fs.createReadStream(imgPath) }, threadID, () => { try { fs.unlinkSync(imgPath); } catch {} });
  } catch { api.sendMessage(`🏆 فاز ${winName}! +${prize.toLocaleString()} $`, threadID); }
};
