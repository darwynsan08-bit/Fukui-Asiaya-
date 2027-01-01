const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "ملفي",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "عرض ملف العضو كصورة",
    commandCategory: "عام",
    usages: "ملفي",
    cooldowns: 10,
};

const regPath    = path.join(__dirname, '..', '..', 'data', 'registered_users.json');
const agePath    = path.join(__dirname, '..', '..', 'data', 'ages.json');
const genderPath = path.join(__dirname, '..', '..', 'data', 'genders.json');
const xpPath     = path.join(__dirname, '..', '..', 'data', 'xp.json');
const bankPath   = path.join(__dirname, 'بنك', 'banking', 'banking.json');
const cacheDir   = path.join(__dirname, 'cache');

function loadJson(filePath) {
    try {
        if (!fs.existsSync(filePath)) return {};
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : parsed;
    } catch { return {}; }
}

function xpForNextLevel(level) {
    return level * 100;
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

function getRank(money) {
    if (money >= 100000) return "أسطوري";
    if (money >= 50000)  return "ذهبي";
    if (money >= 20000)  return "فضي";
    if (money >= 5000)   return "برونزي";
    if (money >= 1000)   return "مبتدئ";
    return "بلا رتبة";
}

async function buildCard(data) {
    const { userName, age, gender, regDate, senderID, wallet, bank, xp, level, reputation, commandsUsed, rank } = data;

    const W = 780, H = 420;
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');

    // ── خلفية ──
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, W, H);

    // ── شريط جانبي أيسر ──
    const sideGrad = ctx.createLinearGradient(0, 0, 0, H);
    sideGrad.addColorStop(0, '#1a1f2e');
    sideGrad.addColorStop(1, '#0d1117');
    ctx.fillStyle = sideGrad;
    ctx.fillRect(0, 0, 260, H);

    // ── خط فاصل ──
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(260, 20);
    ctx.lineTo(260, H - 20);
    ctx.stroke();

    // ── صورة البروفايل ──
    let avatar = null;
    try {
        const avatarUrl = `https://graph.facebook.com/${senderID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(avatarUrl, { responseType: 'arraybuffer', timeout: 8000 });
        avatar = await loadImage(Buffer.from(res.data));
    } catch {}

    const avatarX = 130, avatarY = 130, avatarR = 75;

    // حلقة خارجية صفراء
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#f6c90e';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (avatar) {
        drawCircleImage(ctx, avatar, avatarX, avatarY, avatarR);
    } else {
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fillStyle = '#2d3748';
        ctx.fill();
    }

    // ── شارة المستوى ──
    ctx.beginPath();
    ctx.arc(avatarX + 55, avatarY + 55, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#f6c90e';
    ctx.fill();
    ctx.fillStyle = '#0d1117';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(level, avatarX + 55, avatarY + 60);

    // ── الاسم ──
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(userName || 'مجهول', avatarX, avatarY + 115);

    // ── شارة عضو ──
    ctx.fillStyle = '#2d3748';
    ctx.beginPath();
    ctx.roundRect(avatarX - 35, avatarY + 125, 70, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#a0aec0';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('عضو', avatarX, avatarY + 140);

    // ── شريط XP ──
    const barY = avatarY + 165;
    const barW = 180, barH = 8;
    const barX = avatarX - barW / 2;
    const xpNeeded = xpForNextLevel(level);
    const xpProgress = Math.min(xp / xpNeeded, 1);

    ctx.fillStyle = '#2d3748';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    ctx.fillStyle = '#f6c90e';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * xpProgress, barH, 4);
    ctx.fill();

    ctx.fillStyle = '#a0aec0';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${xp} / ${xpNeeded} XP`, avatarX, barY + 22);

    // ── الترتيب ──
    ctx.fillStyle = '#f6c90e';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`الترتيب العالمي #${rank}`, avatarX, barY + 45);

    // ══════════════════════════════════
    // ── الجانب الأيمن ──
    // ══════════════════════════════════

    const rx = 560; // مركز العمود الأيمن
    const col2 = 720;

    // ── الاسم الكبير ──
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(userName || 'مجهول', W - 30, 55);

    // ── شارة عضو جديد ──
    ctx.fillStyle = '#1a2744';
    ctx.beginPath();
    ctx.roundRect(280, 30, 110, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.font = '13px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('عضو جديد 🔰', 290, 49);

    // ── السن والجنس ──
    ctx.fillStyle = '#a0aec0';
    ctx.font = '14px Arial';
    ctx.textAlign = 'right';
    const genderIcon = gender === 'ذكر' ? '👦' : gender === 'أنثى' ? '👧' : '❓';
    ctx.fillText(`السن: ${age || '؟'} | الجنس: ${gender || 'غير مسجل'} ${genderIcon}`, W - 30, 85);

    // الحالة والنقابة
    ctx.fillStyle = '#718096';
    ctx.font = '13px Arial';
    ctx.fillText('الحالة: أعزب', W - 30, 110);
    ctx.fillText('النقابة: مستكشف حر', W - 30, 130);

    // ── فاصل ──
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(280, 145);
    ctx.lineTo(W - 20, 145);
    ctx.stroke();

    // ── بيانات الاقتصاد ──
    function drawStat(label, value, x, y, valueColor) {
        ctx.fillStyle = valueColor || '#f6c90e';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(value, x, y);
        ctx.fillStyle = '#718096';
        ctx.font = '12px Arial';
        ctx.fillText(label, x, y + 20);
    }

    // صف 1: المحفظة والبنك
    drawStat('المحفظة', `${wallet.toLocaleString()} $`, col2 - 120, 195, '#f6c90e');
    drawStat('البنك',   `${bank.toLocaleString()} $`,   col2 + 20,  195, '#f6c90e');

    // فاصل
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(280, 225);
    ctx.lineTo(W - 20, 225);
    ctx.stroke();

    // صف 2: الخبرة والمستوى
    drawStat('الخبرة',   `${xp} XP`, col2 - 120, 265, '#a855f7');
    drawStat('المستوى',  `${level}`, col2 + 20,  265, '#ffffff');

    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(280, 290);
    ctx.lineTo(W - 20, 290);
    ctx.stroke();

    // صف 3: السمعة والأوامر
    drawStat('السمعة',          `${reputation}`, col2 - 120, 335, '#ffffff');
    drawStat('الأوامر المستخدمة', `${commandsUsed}`, col2 + 20, 335, '#ffffff');

    // ── تاريخ الانضمام ──
    ctx.fillStyle = '#4a5568';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`انضم في: ${regDate || 'غير معروف'}`, W - 30, H - 20);

    return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, Currencies }) {
    const { threadID, messageID, senderID } = event;

    const regData    = loadJson(regPath);
    const ageData    = loadJson(agePath);
    const genderData = loadJson(genderPath);
    const xpData     = loadJson(xpPath);

    // ── بيانات التسجيل ──
    const regInfo    = regData[senderID];
    const ageInfo    = ageData[senderID];
    const genderInfo = genderData[senderID];
    const xpInfo     = xpData[senderID] || { xp: 0, level: 1 };

    // ── الاسم ──
    let userName = regInfo?.name || ageInfo?.name || genderInfo?.name || null;
    if (!userName) {
        try {
            const info = await api.getUserInfo(senderID);
            userName = info[senderID]?.name || 'مجهول';
        } catch { userName = 'مجهول'; }
    }

    // ── المحفظة ──
    let wallet = 0;
    try {
        const currData = await Currencies.getData(senderID);
        wallet = currData?.money || 0;
    } catch {}

    // ── البنك ──
    let bank = 0;
    try {
        const bankData = JSON.parse(fs.readFileSync(bankPath, 'utf-8'));
        const bankUser = bankData.find(u => u.senderID === senderID);
        bank = bankUser?.money || 0;
    } catch {}

    // ── XP والمستوى ──
    const xp    = xpInfo.xp    || 0;
    const level = xpInfo.level || 1;

    // ── الترتيب ──
    let rank = 1;
    try {
        const allXp = Object.entries(xpData).sort((a, b) => {
            return ((b[1].level * 1000) + b[1].xp) - ((a[1].level * 1000) + a[1].xp);
        });
        rank = allXp.findIndex(([id]) => id === senderID) + 1 || 1;
    } catch {}

    api.sendMessage('⏳ جاري تحميل ملفك...', threadID);

    try {
        fs.ensureDirSync(cacheDir);

        const imgBuffer = await buildCard({
            userName,
            age:          ageInfo?.age      || null,
            gender:       genderInfo?.gender || null,
            regDate:      regInfo?.date || ageInfo?.date || genderInfo?.date || null,
            senderID,
            wallet,
            bank,
            xp,
            level,
            reputation:   0,
            commandsUsed: 0,
            rank,
        });

        const imgPath = path.join(cacheDir, `profile-${senderID}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );
    } catch (err) {
        console.error('خطأ في بناء الملف:', err.message);
        api.sendMessage('حدث خطأ أثناء تحميل ملفك، حاول مرة أخرى.', threadID, messageID);
    }
};