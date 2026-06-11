const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "مالك",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "داروين",
    description: "معلومات المطور",
    commandCategory: "عام",
    usages: "مالك",
    cooldowns: 5,
};

const DEV_ID   = '61570782968645';
const BOT_ID   = '61563738496733';
const cacheDir = path.join(__dirname, 'cache');

function getUptime() {
    const s = Math.floor(process.uptime());
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h}:${m}:${sec}`;
}

function getMemory() {
    const used  = (process.memoryUsage().heapUsed / 1024 / 1024 / 1024).toFixed(2);
    const total = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
    return `${used} / ${total} GB`;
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

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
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
    if (fill)   { ctx.fillStyle = fill;     ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

async function buildCard(uptime, memory) {
    const W = 680, H = 520;
    const canvas = createCanvas(W, H);
    const ctx    = canvas.getContext('2d');

    // ── خلفية ──
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0,   '#0a0a1a');
    bg.addColorStop(0.5, '#0d1117');
    bg.addColorStop(1,   '#0a0a1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── إطار خارجي ──
    ctx.strokeStyle = '#f6c90e';
    ctx.lineWidth = 3;
    roundRect(ctx, 5, 5, W - 10, H - 10, 16, null, '#f6c90e');

    // ── هيدر ذهبي ──
    const hGrad = ctx.createLinearGradient(0, 0, W, 0);
    hGrad.addColorStop(0, '#8B6914');
    hGrad.addColorStop(0.5, '#f6c90e');
    hGrad.addColorStop(1, '#8B6914');
    roundRect(ctx, 5, 5, W - 10, 70, 14, hGrad, null);

    ctx.fillStyle = '#1a1000';
    ctx.font = 'bold 26px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('👑 معلومات المطور 👑', W / 2, 48);

    // ── صورة المطور ──
    let avatar = null;
    try {
        const url = `https://graph.facebook.com/${DEV_ID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 });
        avatar = await loadImage(Buffer.from(res.data));
    } catch {}

    const avatarX = W / 2, avatarY = 155, avatarR = 65;

    // حلقة ذهبية
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#f6c90e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // حلقة داخلية
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246,201,14,0.3)';
    ctx.lineWidth = 8;
    ctx.stroke();

    if (avatar) {
        drawCircleImage(ctx, avatar, avatarX, avatarY, avatarR);
    } else {
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fillStyle = '#2d3748';
        ctx.fill();
    }

    // اسم المطور
    ctx.fillStyle = '#f6c90e';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('✦ داروين ✦', W / 2, 248);

    ctx.fillStyle = '#a0aec0';
    ctx.font = '15px Arial';
    ctx.fillText('مطور بوتات | السودان 🇸🇩', W / 2, 272);

    // ── فاصل ──
    const lineGrad = ctx.createLinearGradient(40, 0, W - 40, 0);
    lineGrad.addColorStop(0, 'transparent');
    lineGrad.addColorStop(0.5, '#f6c90e');
    lineGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 285);
    ctx.lineTo(W - 40, 285);
    ctx.stroke();

    // ── بطاقات المعلومات ──
    const cards = [
        { label: '🎂 العمر',    value: '17 سنة' },
        { label: '🌍 البلد',    value: 'السودان' },
        { label: '💼 المهنة',   value: 'مطور بوتات' },
        { label: '🔖 البوت',    value: 'OSCAR Bot' },
        { label: '⏱️ التشغيل', value: uptime },
        { label: '💾 الذاكرة',  value: memory },
    ];

    const colW   = (W - 60) / 2;
    const startY = 300;
    const cardH  = 52;
    const gap    = 8;

    for (let i = 0; i < cards.length; i++) {
        const col  = i % 2;
        const row  = Math.floor(i / 2);
        const cx   = 20 + col * (colW + 20);
        const cy   = startY + row * (cardH + gap);

        roundRect(ctx, cx, cy, colW, cardH, 10, 'rgba(255,255,255,0.05)', 'rgba(246,201,14,0.25)');

        ctx.fillStyle = '#a0aec0';
        ctx.font = '13px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(cards[i].label, cx + colW - 12, cy + 20);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(cards[i].value, cx + colW - 12, cy + 40);
    }

    // ── Node.js ──
    const nodeY = startY + 3 * (cardH + gap);
    roundRect(ctx, 20, nodeY, W - 40, cardH, 10, 'rgba(255,255,255,0.04)', 'rgba(246,201,14,0.2)');
    ctx.fillStyle = '#68d391';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`🟢 Node.js ${process.version}`, W / 2, nodeY + 32);

    // ── فوتر ──
    ctx.fillStyle = '#718096';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('صُنع بـ 🤍 في السودان', W / 2, H - 18);

    return canvas.toBuffer('image/png');
}

module.exports.HakimRun = async function ({ api, event }) {
    const { threadID, messageID } = event;

    const os     = require('os');
    const uptime = getUptime();
    const memory = getMemory();

    // ── عشوائي: نص أو صورة ──
    const showImage = Math.random() < 0.5;

    if (!showImage) {
        // ── النسخة النصية ──
        return api.sendMessage(
`
●━━━━━━━━━━━━━━━━━━━━━●
 ⦿ ⟬ 👑 مـعـلـومـات الـمـطـور ⟭ ⦿
●━━━━━━━━━━━━━━━━━━━━━●
┇
┇  ⠀ ✦ داروين ✦
┇
┝━━━━ 📋 البيانات ━━━━━━
┇ 🏷️ الاسم    ⟫ داروين
┇ 🎂 العمر    ⟫ 17 سنة
┇ 🌍 البلد    ⟫ 🇸🇩 السودان
┇ 💼 المهنة   ⟫ مطور بوتات
┇
┝━━━━ 🤖 البوت ━━━━━━━━
┇ 🔖 الاسم   ⟫ OSCAR Bot
┇ 🆔 الآيدي  ⟫ ${BOT_ID}
┇ 🔑 الصلاحية ⟫ مطور كامل
┇
┝━━━━ ⚙️ حالة السيرفر ━━━━
┇ ⏱️ التشغيل ⟫ ${uptime}
┇ 💾 الذاكرة ⟫ ${memory}
┇ 🟢 Node.js ⟫ ${process.version}
┇
┝━━━━ 📋 الأوامر ━━━━━━
┇ 📊 المطور حالة
┇ 📡 المطور مجموعات
┇ 📢 المطور رسالة [نص]
┇ 👤 المطور معلومات
┇
●━━━━━━━━━━━━━━━━━━━━━●
  🌟 صُنع بـ 🤍 في السودان 🌟
●━━━━━━━━━━━━━━━━━━━━━●`,
            threadID, messageID
        );
    }

    // ── النسخة المصورة ──
    try {
        fs.ensureDirSync(cacheDir);
        const imgBuffer = await buildCard(uptime, memory);
        const imgPath   = path.join(cacheDir, `owner-${Date.now()}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );
    } catch (err) {
        console.error('خطأ في بناء صورة المالك:', err.message);
        api.sendMessage('حدث خطأ، حاول مرة أخرى.', threadID, messageID);
    }
};