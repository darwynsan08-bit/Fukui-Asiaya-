const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "متجر",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "سوق الألقاب - اشتري لقبك",
    commandCategory: "اقتصاد",
    usages: "متجر [1-4] | متجر شراء [رقم]",
    cooldowns: 5,
};

// ── مسارات ──
const titlesPath = path.join(__dirname, '..', '..', 'data', 'titles.json');
const cacheDir   = path.join(__dirname, 'cache');

// ── كل الألقاب ──
const ALL_TITLES = [
    // صفحة 1
    { id: 1,  name: "المغامر",         price: 500 },
    { id: 2,  name: "الصياد",          price: 1500 },
    { id: 3,  name: "التاجر",          price: 3000 },
    { id: 4,  name: "الفارس",          price: 5000 },
    { id: 5,  name: "النبيل",          price: 10000 },
    { id: 6,  name: "الزعيم",          price: 20000 },
    { id: 7,  name: "الشبح",           price: 35000 },
    { id: 8,  name: "النينجا",         price: 50000 },
    // صفحة 2
    { id: 9,  name: "الجلاد",          price: 75000 },
    { id: 10, name: "الأسطورة",        price: 100000 },
    { id: 11, name: "الإمبراطور",      price: 150000 },
    { id: 12, name: "الساحر الأعظم",   price: 250000 },
    { id: 13, name: "قاهر التنانين",   price: 400000 },
    { id: 14, name: "الملياردير",      price: 600000 },
    { id: 15, name: "حاكم الظلال",     price: 1000000 },
    { id: 16, name: "ملك الرعد",       price: 2500000 },
    // صفحة 3
    { id: 17, name: "ملك القراصنة",    price: 5000000 },
    { id: 18, name: "مدمر العوالم",    price: 10000000 },
    { id: 19, name: "الكيان المجهول",  price: 25000000 },
    { id: 20, name: "وريث العرش",      price: 50000000 },
    { id: 21, name: "ملك الحرب",       price: 100000000 },
    { id: 22, name: "سلطان الكون",     price: 200000000 },
    { id: 23, name: "حاصد الأرواح",    price: 400000000 },
    { id: 24, name: "راعي الفناء",     price: 750000000 },
    // صفحة 4
    { id: 25, name: "ملك الأبدية",     price: 1500000000 },
    { id: 26, name: "ناقض القوانين",   price: 3000000000 },
    { id: 27, name: "مطفئ النجوم",     price: 6000000000 },
    { id: 28, name: "سيد الأصفار",     price: 12000000000 },
    { id: 29, name: "بداية النهاية",   price: 25000000000 },
    { id: 30, name: "الفراغ المطلق",   price: 50000000000 },
];

const PAGE_SIZE = 8;

function loadTitles() {
    try {
        if (!fs.existsSync(titlesPath)) {
            fs.ensureDirSync(path.dirname(titlesPath));
            fs.writeJsonSync(titlesPath, {}, { spaces: 2 });
            return {};
        }
        return fs.readJsonSync(titlesPath);
    } catch { return {}; }
}

function saveTitles(data) {
    try {
        fs.ensureDirSync(path.dirname(titlesPath));
        fs.writeJsonSync(titlesPath, data, { spaces: 2 });
        return true;
    } catch { return false; }
}

function getPage(pageNum) {
    const start = (pageNum - 1) * PAGE_SIZE;
    return ALL_TITLES.slice(start, start + PAGE_SIZE);
}

function getUserNextTitle(ownedIds) {
    for (const t of ALL_TITLES) {
        if (!ownedIds.includes(t.id)) return t;
    }
    return null;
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

async function buildCard({ pageNum, titles, userName, senderID, wallet, ownedIds, currentTitle }) {
    const ROW_H = 70;
    const W     = 620;
    const H     = 200 + titles.length * ROW_H + 10;

    const canvas = createCanvas(W, H);
    const ctx    = canvas.getContext('2d');

    // ── خلفية ──
    ctx.fillStyle = '#1a1000';
    ctx.fillRect(0, 0, W, H);

    // إطار ذهبي
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    // ── هيدر ──
    const hGrad = ctx.createLinearGradient(0, 0, W, 0);
    hGrad.addColorStop(0, '#8B6914');
    hGrad.addColorStop(0.5, '#f6c90e');
    hGrad.addColorStop(1, '#8B6914');
    ctx.fillStyle = hGrad;
    ctx.fillRect(3, 3, W - 6, 60);

    ctx.fillStyle = '#1a1000';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`🏷 سوق الألقاب - صفحة [ ${pageNum} ] 🏷`, W / 2, 42);

    // ── بطاقة اللاعب ──
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 70, W - 30, 105);
    ctx.fillStyle = '#0f0a00';
    ctx.fillRect(15, 70, W - 30, 105);

    // صورة البروفايل
    let avatar = null;
    try {
        const url = `https://graph.facebook.com/${senderID}/picture?width=200&height=200&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
        avatar = await loadImage(Buffer.from(res.data));
    } catch {}

    if (avatar) {
        ctx.beginPath();
        ctx.arc(W - 65, 122, 38, 0, Math.PI * 2);
        ctx.strokeStyle = '#f6c90e';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawCircleImage(ctx, avatar, W - 65, 122, 36);
    }

    // اسم اللاعب
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`اللاعب: ${userName}`, W - 115, 98);

    // الرصيد
    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 18px Arial';
    ctx.fillText(`الرصيد: ${wallet.toLocaleString()}$`, W - 115, 125);

    // شريط التقدم نحو اللقب القادم
    const nextTitle = getUserNextTitle(ownedIds);
    if (nextTitle) {
        const progress = Math.min(wallet / nextTitle.price, 1);
        const barX = 20, barY = 148, barW = W - 130, barH = 14;

        ctx.fillStyle = '#2d2000';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 7);
        ctx.fill();

        ctx.fillStyle = '#00e676';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW * progress, barH, 7);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.floor(progress * 100)}%`, barX + (barW * progress) / 2, barY + 11);

        ctx.fillStyle = '#a0aec0';
        ctx.font = '13px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`الهدف القادم: ${nextTitle.name} (${nextTitle.price.toLocaleString()})`, W - 115, 175);
    }

    // ── صفوف الألقاب ──
    for (let i = 0; i < titles.length; i++) {
        const t    = titles[i];
        const rowY = 190 + i * ROW_H;
        const owned = ownedIds.includes(t.id);
        const isCurrent = currentTitle === t.id;

        // خلفية الصف
        ctx.fillStyle = isCurrent ? '#1a2a00' : (owned ? '#0a1a0a' : (i % 2 === 0 ? '#1a1000' : '#140d00'));
        ctx.fillRect(10, rowY, W - 20, ROW_H - 4);

        ctx.strokeStyle = owned ? '#00e676' : '#3d2800';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, rowY, W - 20, ROW_H - 4);

        const midY = rowY + ROW_H / 2 - 2;

        // رقم اللقب
        ctx.fillStyle = '#f6c90e';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`[${t.id}]`, W - 20, midY + 6);

        // اسم اللقب
        ctx.fillStyle = isCurrent ? '#00e676' : (owned ? '#68d391' : '#ffffff');
        ctx.font = `bold 20px Arial`;
        ctx.textAlign = 'right';
        ctx.fillText(t.name, W - 65, midY + 6);

        // الحالة
        const statusText = isCurrent ? 'مجهز ✓' : (owned ? 'مملوك ✓' : 'مغلق 🔒');
        const statusColor = isCurrent ? '#00e676' : (owned ? '#68d391' : '#718096');
        ctx.fillStyle = statusColor;
        ctx.font = '15px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(statusText, W / 2, midY + 6);

        // السعر
        ctx.fillStyle = '#f6c90e';
        ctx.font = 'bold 17px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${t.price.toLocaleString()} $`, 20, midY + 6);
    }

    return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, args, Currencies, Users }) {
    const { threadID, messageID, senderID } = event;

    const titlesData = loadTitles();
    const userTitles = titlesData[senderID] || { owned: [], current: null };

    // ── شراء لقب ──
    if (args[0] === 'شراء' || args[0] === 'buy') {
        const titleId = parseInt(args[1]);
        if (isNaN(titleId) || titleId < 1 || titleId > ALL_TITLES.length) {
            return api.sendMessage('اكتب رقم اللقب صح.\nمثال: متجر شراء 3', threadID, messageID);
        }

        const title = ALL_TITLES.find(t => t.id === titleId);
        if (!title) return api.sendMessage('اللقب مو موجود.', threadID, messageID);

        if (userTitles.owned.includes(titleId)) {
            return api.sendMessage(`عندك "${title.name}" بالفعل.`, threadID, messageID);
        }

        const currData = await Currencies.getData(senderID);
        const wallet   = currData?.money || 0;

        if (wallet < title.price) {
            return api.sendMessage(
                `رصيدك مو كافي.\nالسعر: ${title.price.toLocaleString()}$\nرصيدك: ${wallet.toLocaleString()}$`,
                threadID, messageID
            );
        }

        await Currencies.decreaseMoney(senderID, title.price);
        userTitles.owned.push(titleId);
        userTitles.current = titleId;
        titlesData[senderID] = userTitles;
        saveTitles(titlesData);

        return api.sendMessage(
            `✅ اشتريت لقب "${title.name}" بنجاح!\nتم تجهيزه تلقائياً.`,
            threadID, messageID
        );
    }

    // ── تجهيز لقب مملوك ──
    if (args[0] === 'تجهيز' || args[0] === 'equip') {
        const titleId = parseInt(args[1]);
        if (!userTitles.owned.includes(titleId)) {
            return api.sendMessage('ما عندك هذا اللقب.', threadID, messageID);
        }
        const title = ALL_TITLES.find(t => t.id === titleId);
        userTitles.current = titleId;
        titlesData[senderID] = userTitles;
        saveTitles(titlesData);
        return api.sendMessage(`✅ تم تجهيز لقب "${title.name}".`, threadID, messageID);
    }

    // ── عرض الصفحة ──
    const pageNum = parseInt(args[0]) || 1;
    if (pageNum < 1 || pageNum > 4) {
        return api.sendMessage('الصفحات من 1 إلى 4.\nمثال: متجر 2', threadID, messageID);
    }

    const titles = getPage(pageNum);

    let userName = 'مجهول';
    try {
        const info = await api.getUserInfo(senderID);
        userName   = info[senderID]?.name || 'مجهول';
    } catch {}

    let wallet = 0;
    try {
        const currData = await Currencies.getData(senderID);
        wallet = currData?.money || 0;
    } catch {}

    try {
        fs.ensureDirSync(cacheDir);

        const imgBuffer = await buildCard({
            pageNum,
            titles,
            userName,
            senderID,
            wallet,
            ownedIds:     userTitles.owned,
            currentTitle: userTitles.current,
        });

        const imgPath = path.join(cacheDir, `shop-${senderID}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );
    } catch (err) {
        console.error('خطأ في المتجر:', err.message);
        api.sendMessage('حدث خطأ، حاول مرة أخرى.', threadID, messageID);
    }
};