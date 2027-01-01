const fs   = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
  name: "استثمار",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "استثمر أموالك في أسواق متعددة واربح أو اخسر بناءً على السوق",
  commandCategory: "اقتصاد",
  usages: "استثمار [مبلغ] [قطاع] | استثمار سوق | استثمار محفظتي",
  usePrefix: true,
  cooldowns: 10
};

// ══════════════════════════════════════════
//           مسارات الملفات
// ══════════════════════════════════════════
const investPath = path.join(__dirname, 'cache', 'investments.json');
const marketPath = path.join(__dirname, 'cache', 'market.json');
const cacheDir   = path.join(__dirname, 'cache');

// ══════════════════════════════════════════
//           القطاعات الاستثمارية
// ══════════════════════════════════════════
const SECTORS = {
  "تقنية": {
    emoji: "💻",
    minReturn: -0.35,
    maxReturn: 0.60,
    risk: "عالي",
    riskColor: "#e53e3e",
    description: "أسهم شركات التقنية والذكاء الاصطناعي",
    volatility: 0.9
  },
  "ذهب": {
    emoji: "🥇",
    minReturn: -0.10,
    maxReturn: 0.25,
    risk: "منخفض",
    riskColor: "#48bb78",
    description: "المعادن النفيسة والاحتياطيات",
    volatility: 0.3
  },
  "عقارات": {
    emoji: "🏢",
    minReturn: -0.15,
    maxReturn: 0.35,
    risk: "متوسط",
    riskColor: "#f6c90e",
    description: "العقارات والمشاريع العمرانية",
    volatility: 0.5
  },
  "نفط": {
    emoji: "🛢️",
    minReturn: -0.40,
    maxReturn: 0.70,
    risk: "خطر جداً",
    riskColor: "#fc8181",
    description: "أسواق النفط والطاقة العالمية",
    volatility: 1.0
  },
  "عملات": {
    emoji: "💱",
    minReturn: -0.20,
    maxReturn: 0.40,
    risk: "متوسط-عالي",
    riskColor: "#f6ad55",
    description: "العملات الرقمية والفوركس",
    volatility: 0.7
  },
  "غذاء": {
    emoji: "🌾",
    minReturn: -0.05,
    maxReturn: 0.18,
    risk: "آمن",
    riskColor: "#68d391",
    description: "قطاع الغذاء والزراعة المستدامة",
    volatility: 0.2
  }
};

// ══════════════════════════════════════════
//           أحداث السوق العشوائية
// ══════════════════════════════════════════
const MARKET_EVENTS = [
  { name: "انهيار السوق 📉", multiplier: -0.3, chance: 0.05 },
  { name: "طفرة اقتصادية 🚀", multiplier: 0.4, chance: 0.05 },
  { name: "أزمة بترول ⛽", multiplier: -0.2, chance: 0.08 },
  { name: "ثورة تقنية 🤖", multiplier: 0.3, chance: 0.08 },
  { name: "استقرار السوق ⚖️", multiplier: 0.05, chance: 0.30 },
  { name: "تقلبات عادية 📊", multiplier: 0.0, chance: 0.44 }
];

// ══════════════════════════════════════════
//           تحميل وحفظ البيانات
// ══════════════════════════════════════════
function loadInvestments() {
  try {
    if (!fs.existsSync(investPath)) return {};
    return JSON.parse(fs.readFileSync(investPath, 'utf-8'));
  } catch { return {}; }
}

function saveInvestments(data) {
  try {
    fs.ensureDirSync(cacheDir);
    fs.writeFileSync(investPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch {}
}

function loadMarket() {
  try {
    if (!fs.existsSync(marketPath)) return { event: null, lastUpdate: 0 };
    return JSON.parse(fs.readFileSync(marketPath, 'utf-8'));
  } catch { return { event: null, lastUpdate: 0 }; }
}

function saveMarket(data) {
  try {
    fs.ensureDirSync(cacheDir);
    fs.writeFileSync(marketPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch {}
}

// ══════════════════════════════════════════
//           حساب حالة السوق
// ══════════════════════════════════════════
function getMarketEvent() {
  const market = loadMarket();
  const now = Date.now();
  // تجديد السوق كل 3 ساعات
  if (now - market.lastUpdate > 3 * 60 * 60 * 1000) {
    const rand = Math.random();
    let cumulative = 0;
    let selectedEvent = MARKET_EVENTS[MARKET_EVENTS.length - 1];
    for (const evt of MARKET_EVENTS) {
      cumulative += evt.chance;
      if (rand <= cumulative) { selectedEvent = evt; break; }
    }
    const newMarket = { event: selectedEvent, lastUpdate: now };
    saveMarket(newMarket);
    return selectedEvent;
  }
  return market.event || MARKET_EVENTS[MARKET_EVENTS.length - 1];
}

// ══════════════════════════════════════════
//           حساب العائد
// ══════════════════════════════════════════
function calculateReturn(sector, amount, marketEvent) {
  const s = SECTORS[sector];
  const baseReturn = s.minReturn + Math.random() * (s.maxReturn - s.minReturn);
  const marketEffect = marketEvent.multiplier * s.volatility;
  const totalReturn = baseReturn + marketEffect;
  const finalReturn = Math.max(-0.90, Math.min(2.0, totalReturn));
  const profit = Math.round(amount * finalReturn);
  return { profit, rate: (finalReturn * 100).toFixed(1) };
}

// ══════════════════════════════════════════
//           رسم الكارد الرئيسي
// ══════════════════════════════════════════
function drawCircleImage(ctx, img, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawRoundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill)   { ctx.fillStyle = fill;     ctx.fill();   }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

async function buildInvestCard({
  targetID, targetName, sector, amount, profit,
  rate, newBalance, marketEvent, duration
}) {
  const W = 800, H = 420;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const isProfit = profit >= 0;

  // ── خلفية متدرجة ──
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0,   '#0a0a1a');
  bgGrad.addColorStop(0.4, '#0f1535');
  bgGrad.addColorStop(1,   '#0a0a1a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // ── شبكة خلفية ──
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // ── توهج ملون في الخلفية ──
  const glowColor = isProfit ? 'rgba(72,187,120,0.12)' : 'rgba(229,62,62,0.12)';
  const bgGlow = ctx.createRadialGradient(W * 0.75, H * 0.3, 10, W * 0.75, H * 0.3, 300);
  bgGlow.addColorStop(0, glowColor);
  bgGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, W, H);

  // ── إطار خارجي ──
  ctx.lineWidth = 3;
  const frameGrad = ctx.createLinearGradient(0, 0, W, H);
  frameGrad.addColorStop(0, '#6366f1');
  frameGrad.addColorStop(0.5, isProfit ? '#48bb78' : '#e53e3e');
  frameGrad.addColorStop(1, '#6366f1');
  ctx.strokeStyle = frameGrad;
  drawRoundRect(ctx, 4, 4, W - 8, H - 8, 16, null, null);
  ctx.stroke();

  // ── شريط علوي ──
  const topBar = ctx.createLinearGradient(0, 0, W, 0);
  topBar.addColorStop(0, 'rgba(99,102,241,0.3)');
  topBar.addColorStop(0.5, 'rgba(99,102,241,0.15)');
  topBar.addColorStop(1, 'rgba(99,102,241,0.3)');
  ctx.fillStyle = topBar;
  ctx.fillRect(4, 4, W - 8, 70);

  // عنوان
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('🏦 منصة الاستثمار الذكي', W - 25, 48);

  // وقت الاستثمار
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`⏱ مدة الاستثمار: ${duration} دقيقة`, 25, 48);

  // ── صورة البروفايل ──
  let avatar = null;
  try {
    const url = `https://graph.facebook.com/${targetID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 });
    avatar = await loadImage(Buffer.from(res.data));
  } catch {}

  const avX = 100, avY = 200, avR = 70;

  // ضوء خلف الصورة
  const avGlow = ctx.createRadialGradient(avX, avY, 10, avX, avY, avR + 40);
  avGlow.addColorStop(0, isProfit ? 'rgba(72,187,120,0.5)' : 'rgba(229,62,62,0.5)');
  avGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = avGlow;
  ctx.beginPath(); ctx.arc(avX, avY, avR + 40, 0, Math.PI * 2); ctx.fill();

  // حلقة متدرجة
  const ringGrad = ctx.createLinearGradient(avX - avR, avY - avR, avX + avR, avY + avR);
  ringGrad.addColorStop(0, '#6366f1');
  ringGrad.addColorStop(0.5, isProfit ? '#48bb78' : '#e53e3e');
  ringGrad.addColorStop(1, '#6366f1');
  ctx.beginPath(); ctx.arc(avX, avY, avR + 8, 0, Math.PI * 2);
  ctx.strokeStyle = ringGrad; ctx.lineWidth = 4; ctx.stroke();

  if (avatar) drawCircleImage(ctx, avatar, avX, avY, avR);
  else {
    ctx.beginPath(); ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b'; ctx.fill();
  }

  // اسم المستخدم
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(targetName, avX, avY + avR + 22);

  // ── بطاقة القطاع ──
  const secX = 195, secY = 85;
  drawRoundRect(ctx, secX, secY, 270, 80, 12, 'rgba(99,102,241,0.15)', '#6366f1');
  ctx.lineWidth = 1;

  const sec = SECTORS[sector];
  ctx.fillStyle = '#a5b4fc';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('القطاع الاستثماري', secX + 15, secY + 25);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 26px Arial';
  ctx.fillText(`${sec.emoji} ${sector}`, secX + 15, secY + 58);

  ctx.fillStyle = sec.riskColor;
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'right';
  ctx.fillText(`⚠ ${sec.risk}`, secX + 255, secY + 25);

  // ── بطاقة المبلغ ──
  const amtX = 475, amtY = 85;
  drawRoundRect(ctx, amtX, amtY, 295, 80, 12, 'rgba(99,102,241,0.15)', '#6366f1');
  ctx.lineWidth = 1;

  ctx.fillStyle = '#a5b4fc';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('المبلغ المستثمر', amtX + 15, amtY + 25);

  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 30px Arial';
  ctx.fillText(`💰 ${amount.toLocaleString()} $`, amtX + 15, amtY + 62);

  // ── بطاقة النتيجة الكبيرة ──
  const resX = 195, resY = 180;
  const resColor = isProfit ? 'rgba(72,187,120,0.2)' : 'rgba(229,62,62,0.2)';
  const resBorder = isProfit ? '#48bb78' : '#e53e3e';
  drawRoundRect(ctx, resX, resY, 575, 110, 14, resColor, resBorder);
  ctx.lineWidth = 2;

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(isProfit ? '📈 إجمالي الأرباح' : '📉 إجمالي الخسائر', resX + 20, resY + 30);

  ctx.fillStyle = isProfit ? '#48bb78' : '#fc8181';
  ctx.font = 'bold 55px Arial';
  ctx.fillText(
    `${isProfit ? '+' : ''}${profit.toLocaleString()} $`,
    resX + 20, resY + 88
  );

  // نسبة العائد
  ctx.fillStyle = isProfit ? '#9ae6b4' : '#feb2b2';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'right';
  ctx.fillText(`${isProfit ? '▲' : '▼'} ${Math.abs(rate)}%`, resX + 555, resY + 88);

  // ── بطاقة حدث السوق ──
  const evtX = 195, evtY = 305;
  drawRoundRect(ctx, evtX, evtY, 270, 70, 10, 'rgba(245,158,11,0.15)', '#f59e0b');
  ctx.lineWidth = 1;

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('حدث السوق الحالي', evtX + 12, evtY + 22);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 17px Arial';
  ctx.fillText(marketEvent.name, evtX + 12, evtY + 52);

  // ── بطاقة الرصيد ──
  const balX = 475, balY = 305;
  drawRoundRect(ctx, balX, balY, 295, 70, 10, 'rgba(99,102,241,0.2)', '#818cf8');
  ctx.lineWidth = 1;

  ctx.fillStyle = '#a5b4fc';
  ctx.font = 'bold 13px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('رصيدك بعد الاستثمار', balX + 12, balY + 22);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Arial';
  ctx.fillText(`💵 ${newBalance.toLocaleString()} $`, balX + 12, balY + 54);

  // ── خط سفلي ──
  const lineGrad = ctx.createLinearGradient(20, 0, W - 20, 0);
  lineGrad.addColorStop(0, 'transparent');
  lineGrad.addColorStop(0.3, '#6366f1');
  lineGrad.addColorStop(0.7, isProfit ? '#48bb78' : '#e53e3e');
  lineGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(20, 388); ctx.lineTo(W - 20, 388); ctx.stroke();

  // نص سفلي
  ctx.fillStyle = '#64748b';
  ctx.font = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ الاستثمار الذكي • الأرباح والخسائر مبنية على تحليل السوق الحقيقي', W / 2, 408);

  return canvas.toBuffer('image/png');
}

// ══════════════════════════════════════════
//           كارد السوق
// ══════════════════════════════════════════
async function buildMarketCard(marketEvent) {
  const W = 750, H = 480;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // خلفية
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a0a1a'); bg.addColorStop(1, '#0f1535');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // شبكة
  ctx.strokeStyle = 'rgba(99,102,241,0.07)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // إطار
  const frame = ctx.createLinearGradient(0, 0, W, H);
  frame.addColorStop(0, '#6366f1'); frame.addColorStop(0.5, '#f59e0b'); frame.addColorStop(1, '#6366f1');
  ctx.strokeStyle = frame; ctx.lineWidth = 3;
  drawRoundRect(ctx, 4, 4, W - 8, H - 8, 16, null, null); ctx.stroke();

  // عنوان
  ctx.fillStyle = '#f6c90e';
  ctx.font = 'bold 28px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('📊 لوحة الأسواق الاستثمارية', W / 2, 55);

  ctx.strokeStyle = 'rgba(99,102,241,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(40, 70); ctx.lineTo(W - 40, 70); ctx.stroke();

  // حدث السوق
  drawRoundRect(ctx, 30, 82, W - 60, 55, 10, 'rgba(245,158,11,0.15)', '#f59e0b');
  ctx.lineWidth = 1;
  ctx.fillStyle = '#fde68a'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center';
  ctx.fillText(`🌐 حدث السوق الحالي: ${marketEvent.name}`, W / 2, 116);

  // القطاعات
  const sectorList = Object.entries(SECTORS);
  const colW = (W - 60) / 2;

  sectorList.forEach(([name, sec], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 30 + col * (colW + 10);
    const y = 155 + row * 95;

    const mEffect = (marketEvent.multiplier * sec.volatility * 100).toFixed(1);
    const mColor = marketEvent.multiplier >= 0 ? 'rgba(72,187,120,0.15)' : 'rgba(229,62,62,0.15)';
    const mBorder = marketEvent.multiplier >= 0 ? '#48bb78' : '#e53e3e';

    drawRoundRect(ctx, x, y, colW, 80, 10, mColor, mBorder);
    ctx.lineWidth = 1;

    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 20px Arial';
    ctx.fillText(`${sec.emoji} ${name}`, x + colW - 12, y + 28);

    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Arial';
    ctx.fillText(sec.description, x + colW - 12, y + 48);

    ctx.fillStyle = sec.riskColor; ctx.font = 'bold 13px Arial';
    ctx.fillText(`⚠ ${sec.risk}`, x + colW - 12, y + 68);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#a5b4fc'; ctx.font = '13px Arial';
    ctx.fillText(`عائد: ${(sec.minReturn*100).toFixed(0)}% ~ +${(sec.maxReturn*100).toFixed(0)}%`, x + 12, y + 28);

    const mSign = parseFloat(mEffect) >= 0 ? '+' : '';
    ctx.fillStyle = parseFloat(mEffect) >= 0 ? '#9ae6b4' : '#feb2b2';
    ctx.font = 'bold 14px Arial';
    ctx.fillText(`تأثير السوق: ${mSign}${mEffect}%`, x + 12, y + 55);
  });

  // تذييل
  ctx.strokeStyle = 'rgba(99,102,241,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(40, H - 38); ctx.lineTo(W - 40, H - 38); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.font = '13px Arial'; ctx.textAlign = 'center';
  ctx.fillText('استخدم: استثمار [مبلغ] [قطاع] — مثال: استثمار 5000 تقنية', W / 2, H - 18);

  return canvas.toBuffer('image/png');
}

// ══════════════════════════════════════════
//           كارد المحفظة
// ══════════════════════════════════════════
async function buildPortfolioCard({ targetID, targetName, stats }) {
  const W = 750, H = 400;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a0a1a'); bg.addColorStop(1, '#0f1535');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(99,102,241,0.07)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const frame = ctx.createLinearGradient(0, 0, W, H);
  frame.addColorStop(0, '#6366f1'); frame.addColorStop(0.5, '#f59e0b'); frame.addColorStop(1, '#6366f1');
  ctx.strokeStyle = frame; ctx.lineWidth = 3;
  drawRoundRect(ctx, 4, 4, W - 8, H - 8, 16, null, null); ctx.stroke();

  // صورة
  let avatar = null;
  try {
    const url = `https://graph.facebook.com/${targetID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 });
    avatar = await loadImage(Buffer.from(res.data));
  } catch {}

  const avX = 90, avY = 110, avR = 55;
  if (avatar) drawCircleImage(ctx, avatar, avX, avY, avR);
  else {
    ctx.beginPath(); ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(avX, avY, avR + 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center';
  ctx.fillText(targetName, avX, avY + avR + 18);

  // إحصائيات
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f6c90e'; ctx.font = 'bold 24px Arial';
  ctx.fillText('📂 محفظتي الاستثمارية', W - 30, 45);

  ctx.strokeStyle = 'rgba(99,102,241,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(170, 58); ctx.lineTo(W - 30, 58); ctx.stroke();

  const cards = [
    { label: 'إجمالي الاستثمارات', value: `${stats.totalInvested.toLocaleString()} $`, color: '#f6c90e', icon: '💸' },
    { label: 'إجمالي الأرباح', value: `${stats.totalProfit >= 0 ? '+' : ''}${stats.totalProfit.toLocaleString()} $`, color: stats.totalProfit >= 0 ? '#48bb78' : '#e53e3e', icon: stats.totalProfit >= 0 ? '📈' : '📉' },
    { label: 'عدد الصفقات', value: `${stats.trades} صفقة`, color: '#a5b4fc', icon: '🔄' },
    { label: 'صفقات رابحة', value: `${stats.wins} ✅`, color: '#68d391', icon: '🏆' },
    { label: 'صفقات خاسرة', value: `${stats.losses} ❌`, color: '#fc8181', icon: '💔' },
    { label: 'نسبة الفوز', value: `${stats.trades > 0 ? ((stats.wins / stats.trades) * 100).toFixed(1) : 0}%`, color: '#fbbf24', icon: '⚡' }
  ];

  const colW2 = (W - 200) / 3;
  cards.forEach((card, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 175 + col * (colW2 + 10);
    const y = 75 + row * 105;

    drawRoundRect(ctx, x, y, colW2, 90, 10, 'rgba(99,102,241,0.12)', '#4f46e5');
    ctx.lineWidth = 1;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8'; ctx.font = '13px Arial';
    ctx.fillText(`${card.icon} ${card.label}`, x + colW2 / 2, y + 28);

    ctx.fillStyle = card.color; ctx.font = 'bold 18px Arial';
    ctx.fillText(card.value, x + colW2 / 2, y + 62);
  });

  // أفضل قطاع
  if (stats.bestSector) {
    drawRoundRect(ctx, 175, 295, W - 205, 65, 10, 'rgba(245,158,11,0.15)', '#f59e0b');
    ctx.lineWidth = 1;
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
    ctx.fillText(`🌟 أفضل قطاع: ${SECTORS[stats.bestSector]?.emoji || ''} ${stats.bestSector} — ربح ${stats.bestSectorProfit.toLocaleString()} $`, W / 2 + 85, 332);
  }

  ctx.strokeStyle = 'rgba(99,102,241,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(40, H - 28); ctx.lineTo(W - 40, H - 28); ctx.stroke();
  ctx.fillStyle = '#475569'; ctx.font = '13px Arial'; ctx.textAlign = 'center';
  ctx.fillText('منصة الاستثمار الذكي ⚡', W / 2, H - 10);

  return canvas.toBuffer('image/png');
}

// ══════════════════════════════════════════
//           الدالة الرئيسية
// ══════════════════════════════════════════
module.exports.run = async function ({ api, event, args, Currencies, Users }) {
  const { threadID, messageID, senderID } = event;

  // ── عرض السوق ──
  if (args[0] === 'سوق') {
    try {
      const marketEvent = getMarketEvent();
      fs.ensureDirSync(cacheDir);
      const buf = await buildMarketCard(marketEvent);
      const imgPath = path.join(cacheDir, `market-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      await api.sendMessage(
        { attachment: fs.createReadStream(imgPath) },
        threadID,
        () => { try { fs.unlinkSync(imgPath); } catch {} }
      );
    } catch (e) {
      api.sendMessage('❌ حدث خطأ أثناء تحميل السوق.', threadID, messageID);
    }
    return;
  }

  // ── عرض المحفظة ──
  if (args[0] === 'محفظتي') {
    const allInvest = loadInvestments();
    const userInvest = allInvest[senderID] || { trades: 0, wins: 0, losses: 0, totalInvested: 0, totalProfit: 0, sectors: {} };
    const targetName = await Users.getNameUser(senderID);

    let bestSector = null, bestSectorProfit = 0;
    for (const [sec, profit] of Object.entries(userInvest.sectors || {})) {
      if (profit > bestSectorProfit) { bestSectorProfit = profit; bestSector = sec; }
    }

    try {
      fs.ensureDirSync(cacheDir);
      const buf = await buildPortfolioCard({
        targetID: senderID,
        targetName,
        stats: { ...userInvest, bestSector, bestSectorProfit }
      });
      const imgPath = path.join(cacheDir, `portfolio-${senderID}.png`);
      fs.writeFileSync(imgPath, buf);
      await api.sendMessage(
        { attachment: fs.createReadStream(imgPath) },
        threadID,
        () => { try { fs.unlinkSync(imgPath); } catch {} }
      );
    } catch (e) {
      api.sendMessage('❌ حدث خطأ أثناء تحميل المحفظة.', threadID, messageID);
    }
    return;
  }

  // ── الاستثمار الفعلي ──
  const amount  = parseInt(args[0]);
  const sector  = args[1];

  if (!amount || isNaN(amount) || amount <= 0) {
    return api.sendMessage(
      `❌ الاستخدام الصحيح:\n` +
      `• استثمار [مبلغ] [قطاع]\n` +
      `• استثمار سوق — لعرض السوق\n` +
      `• استثمار محفظتي — لعرض إحصائياتك\n\n` +
      `القطاعات المتاحة: ${Object.keys(SECTORS).join(' | ')}`,
      threadID, messageID
    );
  }

  if (!sector || !SECTORS[sector]) {
    return api.sendMessage(
      `❌ قطاع غير صحيح!\nالقطاعات المتاحة:\n${Object.entries(SECTORS).map(([n,s]) => `${s.emoji} ${n} — مخاطرة: ${s.risk}`).join('\n')}`,
      threadID, messageID
    );
  }

  if (amount < 100) return api.sendMessage('❌ الحد الأدنى للاستثمار هو 100 $', threadID, messageID);
  if (amount > 500000) return api.sendMessage('❌ الحد الأقصى للاستثمار هو 500,000 $', threadID, messageID);

  // ── التحقق من الرصيد ──
  let balance = 0, targetName = 'مستخدم';
  try {
    targetName = await Users.getNameUser(senderID);
    const curr = await Currencies.getData(senderID);
    balance = curr?.money || 0;
  } catch {}

  if (balance < amount) {
    return api.sendMessage(
      `❌ رصيدك غير كافٍ!\n💵 رصيدك: ${balance.toLocaleString()} $\n💸 المطلوب: ${amount.toLocaleString()} $`,
      threadID, messageID
    );
  }

  // ── خصم المبلغ فوراً ──
  try {
    await Currencies.setData(senderID, { money: balance - amount });
  } catch {
    return api.sendMessage('❌ حدث خطأ أثناء معالجة الاستثمار.', threadID, messageID);
  }

  // إشعار بدء الاستثمار
  const duration = Math.floor(Math.random() * 4) + 2; // 2-5 دقائق محاكاة
  api.sendMessage(
    `⏳ جاري تحليل السوق وتنفيذ استثمارك...\n📊 القطاع: ${SECTORS[sector].emoji} ${sector}\n💸 المبلغ: ${amount.toLocaleString()} $\nسيتم الإعلان عن النتيجة خلال لحظات...`,
    threadID
  );

  // ── محاكاة وقت الاستثمار ──
  await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));

  // ── حساب النتيجة ──
  const marketEvent = getMarketEvent();
  const { profit, rate } = calculateReturn(sector, amount, marketEvent);
  const finalAmount = amount + profit;
  const newBalance = (balance - amount) + finalAmount;

  // ── تحديث الرصيد ──
  try {
    await Currencies.setData(senderID, { money: newBalance });
  } catch {}

  // ── تحديث إحصائيات الاستثمار ──
  const allInvest = loadInvestments();
  const ui = allInvest[senderID] || { trades: 0, wins: 0, losses: 0, totalInvested: 0, totalProfit: 0, sectors: {} };
  ui.trades++;
  ui.totalInvested += amount;
  ui.totalProfit += profit;
  if (profit >= 0) ui.wins++;
  else ui.losses++;
  ui.sectors[sector] = (ui.sectors[sector] || 0) + profit;
  allInvest[senderID] = ui;
  saveInvestments(allInvest);

  // ── بناء الكارد وإرساله ──
  try {
    fs.ensureDirSync(cacheDir);
    const buf = await buildInvestCard({
      targetID: senderID, targetName, sector, amount, profit,
      rate, newBalance, marketEvent, duration
    });
    const imgPath = path.join(cacheDir, `invest-${senderID}.png`);
    fs.writeFileSync(imgPath, buf);
    await api.sendMessage(
      { attachment: fs.createReadStream(imgPath) },
      threadID,
      () => { try { fs.unlinkSync(imgPath); } catch {} }
    );
  } catch (e) {
    console.error('خطأ في كارد الاستثمار:', e.message);
    api.sendMessage(
      `${profit >= 0 ? '✅ ربحت' : '❌ خسرت'} ${Math.abs(profit).toLocaleString()} $ من استثمارك!\n💵 رصيدك الآن: ${newBalance.toLocaleString()} $`,
      threadID, messageID
    );
  }
};