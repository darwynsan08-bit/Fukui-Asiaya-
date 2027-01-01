const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');
const { isDeveloper } = require("../../utils/developerAccess");

module.exports.config = {
    name: "xp",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "نظام الخبرة والمستوى",
    commandCategory: "عام",
    usages: "xp | xp add [مقدار]",
    cooldowns: 0,
};

const dataPath = path.join(__dirname, '..', '..', 'data', 'xp.json');
const cacheDir = path.join(__dirname, 'cache');

// ── معرف المطور ──
const DEV_ID = '61570782968645';

function loadData() {
    try {
        fs.ensureDirSync(path.dirname(dataPath));
        if (!fs.existsSync(dataPath)) {
            fs.writeJsonSync(dataPath, {}, { spaces: 2 });
            return {};
        }
        return fs.readJsonSync(dataPath);
    } catch { return {}; }
}

function saveData(data) {
    try {
        fs.ensureDirSync(path.dirname(dataPath));
        fs.writeJsonSync(dataPath, data, { spaces: 2 });
        return true;
    } catch { return false; }
}

function xpForNextLevel(level) {
    return level * 100;
}

function addXP(userData, amount) {
    userData.xp    = (userData.xp    || 0) + amount;
    userData.level = (userData.level || 1);
    userData.leveledUp = false;

    while (userData.xp >= xpForNextLevel(userData.level)) {
        userData.xp -= xpForNextLevel(userData.level);
        userData.level += 1;
        userData.leveledUp = true;
    }
    return userData;
}

function getRoleTitle(level) {
    if (level >= 50) return "أسطورة";
    if (level >= 40) return "قائد الفرسان";
    if (level >= 30) return "محارب نخبة";
    if (level >= 20) return "فارس";
    if (level >= 10) return "مقاتل";
    if (level >= 5)  return "مبتدئ";
    return "وافد جديد";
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

async function buildCard({ senderID, userName, level, xp, rank, wallet }) {
    const W = 700, H = 230;
    const canvas = createCanvas(W, H);
    const ctx    = canvas.getContext('2d');

    // ── خلفية طبيعة ──
    try {
        const bgRes = await axios.get(
            'https://i.imgur.com/6JKuCfA.jpeg',
            { responseType: 'arraybuffer', timeout: 8000 }
        );
        const bgImg = await loadImage(Buffer.from(bgRes.data));
        ctx.drawImage(bgImg, 0, 0, W, H);
    } catch {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#1a2a1a');
        bg.addColorStop(1, '#0d1117');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
    }

    // طبقة شفافة فوق الخلفية
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);

    // ── صورة البروفايل ──
    let avatar = null;
    try {
        const avatarUrl = `https://graph.facebook.com/${senderID}/picture?width=300&height=300&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(avatarUrl, { responseType: 'arraybuffer', timeout: 8000 });
        avatar = await loadImage(Buffer.from(res.data));
    } catch {}

    const avatarX = 85, avatarY = 115, avatarR = 70;

    // حلقة بيضاء
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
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

    // ── ID أسفل الصورة ──
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, H - 28, 180, 28);
    ctx.fillStyle = '#a0aec0';
    ctx.font = '11px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`ID: ${senderID}`, 8, H - 10);

    // ── Rank أعلى اليمين ──
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`Rank #${rank}`, W - 20, 35);

    // ── الاسم ──
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(userName, W / 2 + 40, 65);

    // ── الرتبة ──
    const roleTitle = getRoleTitle(level);
    const roleW = ctx.measureText(`★ ${roleTitle} ★`).width + 40;
    const roleX = W / 2 + 40 - roleW / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.roundRect(roleX, 75, roleW, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`★ ${roleTitle} ★`, W / 2 + 40, 94);

    // ── LVL ──
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`LVL ${level}`, 185, 140);

    // ── شريط XP ──
    const barX = 185, barY = 148, barW = 380, barH = 16;
    const needed   = xpForNextLevel(level);
    const progress = Math.min(xp / needed, 1);

    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 8);
    ctx.fill();

    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, '#e2e8f0');
    barGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * progress, barH, 8);
    ctx.fill();

    // نص XP
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`${xp} / ${needed} XP`, barX + barW, barY + 32);

    // ── الرصيد الكلي ──
    const totalBalance = wallet;
    const balBoxX = 185, balBoxY = 170, balBoxW = 220, balBoxH = 42;
    ctx.fillStyle = '#c8970a';
    ctx.beginPath();
    ctx.roundRect(balBoxX, balBoxY, balBoxW, balBoxH, 8);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`$ ${totalBalance.toLocaleString()}`, balBoxX + balBoxW / 2, balBoxY + 28);

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL BALANCE', balBoxX + balBoxW + 12, balBoxY + 28);

    return canvas.toBuffer('image/png');
}

// ── handleEvent: XP لكل رسالة ──
module.exports.handleEvent = async function ({ api, event }) {
    const { threadID, senderID, body } = event;
    if (!body || body.trim() === '') return;

    const data = loadData();
    if (!data[senderID]) data[senderID] = { xp: 0, level: 1, messages: 0 };

    data[senderID].messages = (data[senderID].messages || 0) + 1;

    const earned = Math.floor(Math.random() * 5) + 2;
    data[senderID].leveledUp = false;
    addXP(data[senderID], earned);

    const didLevelUp = data[senderID].leveledUp;
    const newLevel   = data[senderID].level;
    saveData(data);

    if (didLevelUp) {
        api.sendMessage(`تهانينا! وصلت للمستوى ${newLevel} 🎉`, threadID);
    }
};

// ── HakimRun: عرض البطاقة أو رفع XP ──
module.exports.run = async function ({ api, event, args, Currencies, Users }) {
    const { threadID, messageID, senderID, messageReply } = event;

    const data = loadData();

    // ── المطور يرفع XP لشخص بالرد على رسالته ──
    if ((senderID === DEV_ID || isDeveloper(senderID)) && args[0] === 'add') {
        const amount = parseInt(args[1]);
        if (!messageReply) return api.sendMessage('ارد على رسالة الشخص اللي تبي ترفع XP عنده.', threadID, messageID);
        if (isNaN(amount) || amount <= 0) return api.sendMessage('اكتب مقدار XP صحيح.\nمثال: xp add 500', threadID, messageID);

        const targetID = messageReply.senderID;
        if (!data[targetID]) data[targetID] = { xp: 0, level: 1, messages: 0 };

        addXP(data[targetID], amount);
        saveData(data);

        let targetName = 'مجهول';
        try {
            const info = await api.getUserInfo(targetID);
            targetName = info[targetID]?.name || 'مجهول';
        } catch {}

        return api.sendMessage(
            `✅ تم رفع ${amount} XP لـ ${targetName}\nالمستوى الحالي: ${data[targetID].level}`,
            threadID, messageID
        );
    }

    // ── عرض البطاقة ──
    const u     = data[senderID] || { xp: 0, level: 1, messages: 0 };
    const level = u.level || 1;
    const xp    = u.xp    || 0;

    // ترتيب
    const sorted = Object.entries(data).sort((a, b) => {
        return ((b[1].level * 1000) + b[1].xp) - ((a[1].level * 1000) + a[1].xp);
    });
    const rank = sorted.findIndex(([id]) => id === senderID) + 1 || 1;

    // الاسم
    let userName = 'مجهول';
    try {
        const info = await api.getUserInfo(senderID);
        userName = info[senderID]?.name || 'مجهول';
    } catch {}

    // الرصيد
    let wallet = 0;
    try {
        const currData = await Currencies.getData(senderID);
        wallet = currData?.money || 0;
    } catch {}

    try {
        fs.ensureDirSync(cacheDir);

        const imgBuffer = await buildCard({ senderID, userName, level, xp, rank, wallet });
        const imgPath   = path.join(cacheDir, `xp-${senderID}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );
    } catch (err) {
        console.error('خطأ في بناء بطاقة XP:', err.message);
        api.sendMessage('حدث خطأ أثناء تحميل البطاقة، حاول مرة أخرى.', threadID, messageID);
    }
};