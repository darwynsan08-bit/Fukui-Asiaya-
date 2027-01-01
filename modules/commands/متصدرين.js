const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "متصدرين",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "لوحة الثروة الكبرى - أغنى 10 أشخاص في البوت",
    commandCategory: "اقتصاد",
    usages: "متصدرين",
    cooldowns: 10,
};

const bankPath  = path.join(__dirname, 'بنك', 'banking', 'banking.json');
const cacheDir  = path.join(__dirname, 'cache');

function loadBankData() {
    try {
        if (!fs.existsSync(bankPath)) return [];
        return JSON.parse(fs.readFileSync(bankPath, 'utf-8'));
    } catch { return []; }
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

async function fetchAvatar(userID) {
    try {
        const url = `https://graph.facebook.com/${userID}/picture?width=100&height=100&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
        return await loadImage(Buffer.from(res.data));
    } catch { return null; }
}

async function buildCard(topUsers, requesterRank) {
    const ROW_H = 95;
    const W     = 700;
    const H     = 160 + topUsers.length * ROW_H + 50;

    const canvas = createCanvas(W, H);
    const ctx    = canvas.getContext('2d');

    // ── خلفية ──
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, W, H);

    // ── هيدر ذهبي ──
    const headerGrad = ctx.createLinearGradient(0, 0, W, 0);
    headerGrad.addColorStop(0, '#b8860b');
    headerGrad.addColorStop(0.5, '#f6c90e');
    headerGrad.addColorStop(1, '#b8860b');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, W, 120);

    // إطار هيدر
    ctx.strokeStyle = '#8B6914';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, W, 120);

    // عنوان
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 38px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('لوحة الثروة الكبرى', W / 2, 62);

    ctx.font = '18px Arial';
    ctx.fillText('الترتيب بالثروة الكاملة (محفظة + بنك)', W / 2, 95);

    // ── الصفوف ──
    for (let i = 0; i < topUsers.length; i++) {
        const user  = topUsers[i];
        const rowY  = 120 + i * ROW_H;
        const rankN = i + 1;

        // خلفية الصف
        ctx.fillStyle = i % 2 === 0 ? '#1a1a1a' : '#151515';
        ctx.fillRect(0, rowY, W, ROW_H);

        // فاصل
        ctx.strokeStyle = '#2d2d2d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, rowY + ROW_H);
        ctx.lineTo(W, rowY + ROW_H);
        ctx.stroke();

        const midY = rowY + ROW_H / 2;

        // ── رقم الترتيب ──
        const rankColor =
            rankN === 1 ? '#f6c90e' :
            rankN === 2 ? '#c0c0c0' :
            rankN === 3 ? '#cd7f32' :
                          '#2d3748';

        ctx.fillStyle = rankColor;
        ctx.beginPath();
        ctx.roundRect(W - 65, midY - 22, 52, 44, 8);
        ctx.fill();

        ctx.fillStyle = rankN <= 3 ? '#000000' : '#ffffff';
        ctx.font = `bold ${rankN >= 10 ? '18' : '22'}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(rankN, W - 39, midY + 8);

        // ── صورة البروفايل ──
        const avatarX = W - 130, avatarR = 32;
        if (user.avatar) {
            // حلقة
            ctx.beginPath();
            ctx.arc(avatarX, midY, avatarR + 2, 0, Math.PI * 2);
            ctx.strokeStyle = rankColor;
            ctx.lineWidth = 2;
            ctx.stroke();
            drawCircleImage(ctx, user.avatar, avatarX, midY, avatarR);
        } else {
            ctx.beginPath();
            ctx.arc(avatarX, midY, avatarR, 0, Math.PI * 2);
            ctx.fillStyle = '#2d3748';
            ctx.fill();
        }

        // ── الاسم ──
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(user.name, avatarX - 45, midY - 12);

        // ── المحفظة والبنك ──
        ctx.fillStyle = '#718096';
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(
            `$محفظة: ${user.wallet.toLocaleString()}   |   بنك: ${user.bank.toLocaleString()}`,
            avatarX - 45, midY + 16
        );

        // ── الثروة الكلية ──
        ctx.fillStyle = '#00e676';
        ctx.font = 'bold 22px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${user.total.toLocaleString()} $`, 20, midY + 8);
    }

    // ── فوتر: مركز الطالب ──
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, H - 50, W, 50);
    ctx.strokeStyle = '#f6c90e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H - 50);
    ctx.lineTo(W, H - 50);
    ctx.stroke();

    ctx.fillStyle = '#a0aec0';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
        requesterRank > 0
            ? `مركزك الحالي في الثروة: #${requesterRank}`
            : 'ليس لديك رصيد بعد',
        W / 2, H - 18
    );

    return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, Currencies, Users }) {
    const { threadID, messageID, senderID } = event;

    api.sendMessage('⏳ جاري تحميل لوحة الثروة...', threadID);

    try {
        // ── جلب بيانات المحافظ ──
        let allCurrencies = [];
        try {
            allCurrencies = await Currencies.getAll() || [];
        } catch {}

        // ── جلب بيانات البنك ──
        const bankData = loadBankData();

        // ── دمج البيانات ──
        const merged = {};

        for (const u of allCurrencies) {
            const id = String(u.userID || u.id);
            if (!id) continue;
            merged[id] = {
                userID: id,
                wallet: u.money || 0,
                bank:   0,
            };
        }

        for (const b of bankData) {
            const id = String(b.senderID);
            if (!id) continue;
            if (!merged[id]) merged[id] = { userID: id, wallet: 0, bank: 0 };
            merged[id].bank = b.money || 0;
        }

        // ── حساب الثروة الكلية وترتيب ──
        const sorted = Object.values(merged)
            .map(u => ({ ...u, total: u.wallet + u.bank }))
            .filter(u => u.total > 0)
            .sort((a, b) => b.total - a.total);

        const top10 = sorted.slice(0, 10);

        // ── مركز الطالب ──
        const requesterRank = sorted.findIndex(u => u.userID === senderID) + 1;

        // ── جلب الأسماء والصور ──
        const enriched = await Promise.all(top10.map(async (u) => {
            let name = 'مجهول';
            try {
                const info = await api.getUserInfo(u.userID);
                name = info[u.userID]?.name || 'مجهول';
            } catch {}

            const avatar = await fetchAvatar(u.userID);

            return { ...u, name, avatar };
        }));

        // ── بناء الصورة ──
        fs.ensureDirSync(cacheDir);
        const imgBuffer = await buildCard(enriched, requesterRank);
        const imgPath   = path.join(cacheDir, `top-${Date.now()}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );

    } catch (err) {
        console.error('خطأ في المتصدرين:', err.message);
        api.sendMessage('حدث خطأ أثناء تحميل اللوحة، حاول مرة أخرى.', threadID, messageID);
    }
};