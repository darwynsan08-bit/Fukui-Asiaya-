const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "هويتي",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "داروين",
    description: "عرض هوية العضو كصورة مع بياناته المسجلة",
    commandCategory: "عام",
    usages: "هويتي",
    cooldowns: 10,
};

const regPath    = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const agePath    = path.join(__dirname, '..', '..', 'data', 'ages.json');
const genderPath = path.join(__dirname, '..', '..', 'data', 'genders.json');
const cacheDir   = path.join(__dirname, 'cache');

function loadJson(filePath) {
    try {
        if (!fs.existsSync(filePath)) return {};
        return fs.readJsonSync(filePath);
    } catch { return {}; }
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

function drawText(ctx, text, x, y, font, color, align = 'right', shadow = true) {
    ctx.textAlign = align;
    if (shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
    }
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(text, x, y);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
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

async function buildCard(userName, age, gender, regDate, senderID) {
    const W = 700, H = 380;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0,   '#0f0c29');
    bg.addColorStop(0.5, '#302b63');
    bg.addColorStop(1,   '#24243e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const topBar = ctx.createLinearGradient(0, 0, W, 0);
    topBar.addColorStop(0, 'rgba(99,102,241,0.9)');
    topBar.addColorStop(1, 'rgba(168,85,247,0.9)');
    ctx.fillStyle = topBar;
    ctx.fillRect(0, 0, W, 60);

    drawText(ctx, 'بطاقة الهوية', W / 2, 40, 'bold 26px Arial', '#ffffff', 'center');

    roundRect(ctx, 20, 75, W - 40, H - 95, 18, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.15)');

    let avatar;
    try {
        const avatarUrl = `https://graph.facebook.com/${senderID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(avatarUrl, { responseType: 'arraybuffer', timeout: 8000 });
        const imgBuf = Buffer.from(res.data);
        avatar = await loadImage(imgBuf);
    } catch {
        avatar = null;
    }

    const avatarX = 115, avatarY = 185, avatarR = 80;

    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 6, 0, Math.PI * 2);
    const ringGrad = ctx.createLinearGradient(avatarX - avatarR, avatarY - avatarR, avatarX + avatarR, avatarY + avatarR);
    ringGrad.addColorStop(0, '#a855f7');
    ringGrad.addColorStop(1, '#6366f1');
    ctx.fillStyle = ringGrad;
    ctx.fill();

    if (avatar) {
        drawCircleImage(ctx, avatar, avatarX, avatarY, avatarR);
    } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fillStyle = '#4b5563';
        ctx.fill();
        drawText(ctx, '👤', avatarX, avatarY + 14, '60px Arial', '#fff', 'center', false);
        ctx.restore();
    }

    const lineGrad = ctx.createLinearGradient(220, 90, 220, H - 30);
    lineGrad.addColorStop(0, 'rgba(168,85,247,0)');
    lineGrad.addColorStop(0.5, 'rgba(168,85,247,0.7)');
    lineGrad.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, 90);
    ctx.lineTo(220, H - 20);
    ctx.stroke();

    const rx = 660;
    const genderIcon = gender === 'ذكر' ? '👦' : gender === 'أنثى' ? '👧' : '❓';
    const genderColor = gender === 'ذكر' ? '#60a5fa' : gender === 'أنثى' ? '#f472b6' : '#9ca3af';

    drawText(ctx, '👤  ' + (userName || 'غير مسجل'), rx, 130, 'bold 24px Arial', '#f3f4f6', 'right');

    const nameUnderline = ctx.createLinearGradient(rx - 300, 0, rx, 0);
    nameUnderline.addColorStop(0, 'transparent');
    nameUnderline.addColorStop(1, 'rgba(168,85,247,0.6)');
    ctx.fillStyle = nameUnderline;
    ctx.fillRect(rx - 300, 140, 300, 1);

    const ageText = age ? `🎂  ${age} سنة` : '🎂  غير مسجل';
    drawText(ctx, ageText, rx, 185, 'bold 22px Arial', '#e5e7eb', 'right');

    const genderText = gender ? `${genderIcon}  ${gender}` : '❓  غير مسجل';
    drawText(ctx, genderText, rx, 230, 'bold 22px Arial', genderColor, 'right');

    const regText = regDate ? `📅  ${regDate}` : '📅  لم يسجل بعد';
    drawText(ctx, regText, rx, 275, '18px Arial', '#9ca3af', 'right');

    const badgeX = rx - 5, badgeY = 305;
    roundRect(ctx, badgeX - 160, badgeY - 22, 165, 32, 10, 'rgba(99,102,241,0.3)', 'rgba(99,102,241,0.7)');
    drawText(ctx, '✅  عضو موثق', badgeX - 4, badgeY, 'bold 16px Arial', '#a5f3fc', 'right', false);

    const footerGrad = ctx.createLinearGradient(0, 0, W, 0);
    footerGrad.addColorStop(0, 'rgba(99,102,241,0.8)');
    footerGrad.addColorStop(1, 'rgba(168,85,247,0.8)');
    ctx.fillStyle = footerGrad;
    roundRect(ctx, 20, H - 42, W - 40, 30, 10, footerGrad, null);

    drawText(ctx, 'OSCAR Bot  •  طوّره: داروين  •  السودان', W / 2, H - 22, '14px Arial', 'rgba(255,255,255,0.9)', 'center', false);

    return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, Currencies }) {
    const { threadID, messageID, senderID } = event;

    const regData    = loadJson(regPath);
    const ageData    = loadJson(agePath);
    const genderData = loadJson(genderPath);

    const regInfo    = regData[senderID];
    const ageInfo    = ageData[senderID];
    const genderInfo = genderData[senderID];

    let userName = regInfo?.name || ageInfo?.name || genderInfo?.name || null;
    if (!userName) {
        try {
            const info = await api.getUserInfo(senderID);
            userName = info[senderID]?.name || "مجهول";
        } catch { userName = "مجهول"; }
    }

    const age     = ageInfo?.age      || null;
    const gender  = genderInfo?.gender || null;
    const regDate = regInfo?.date || ageInfo?.date || genderInfo?.date || null;

    if (!age && !gender && !regInfo) {
        return api.sendMessage(
`لم تسجّل أي بيانات بعد!

سجّل أولاً بالأوامر دي:
📝 تسجيل [اسمك]
🎂 عمري [عمرك]
🔖 جنسي ذكر / أنثى`,
            threadID, messageID);
    }

    // ── الرصيد من النظام المركزي ──
    let balance = 0;
    try {
        const currData = await Currencies.getData(senderID);
        balance = currData?.money || 0;
    } catch {}

    // ── الجواهر من items.json ──
    let diamonds = 0;
    try {
        const itemsPath = path.join(__dirname, '..', '..', 'data', 'items.json');
        if (fs.existsSync(itemsPath)) {
            const items = JSON.parse(fs.readFileSync(itemsPath, 'utf-8'));
            diamonds = items[senderID]?.diamond || 0;
        }
    } catch {}

    api.sendMessage("⏳ جاري استخراج بطاقتك من السجلات...", threadID);

    try {
        fs.ensureDirSync(cacheDir);
        const imgBuffer = await buildCard(userName, age, gender, regDate, senderID);
        const imgPath = path.join(cacheDir, `id-${senderID}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );
    } catch (err) {
        console.error("خطأ في بناء الهوية:", err.message);
    }

    // ── إرسال ملخص البيانات دائماً بعد الصورة ──
    const genderIcon = gender === 'ذكر' ? '👦' : gender === 'أنثى' ? '👧' : '❓';
    return api.sendMessage(
`━━━━━━━━━━━━━━━━━━━━━━
👤 الاسم   : ${userName}
🎂 العمر   : ${age ? age + ' سنة' : 'غير مسجل'}
${genderIcon} الجنس  : ${gender || 'غير مسجل'}
📅 تاريخ التسجيل : ${regDate || 'غير معروف'}
━━━━━━━━━━━━━━━━━━━━━━
💰 الرصيد  : ${balance.toLocaleString()} جنيه
💎 الجواهر : ${diamonds.toLocaleString()}
━━━━━━━━━━━━━━━━━━━━━━`,
        threadID, messageID);
};