const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');

module.exports.config = {
    name: "تحويل",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "تحويل رصيد لشخص آخر",
    commandCategory: "اقتصاد",
    usages: "تحويل [مبلغ] - رد على رسالة الشخص",
    cooldowns: 10,
};

const cacheDir = path.join(__dirname, 'cache');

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

async function fetchAvatar(userID) {
    try {
        const url = `https://graph.facebook.com/${userID}/picture?width=200&height=200&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
        return await loadImage(Buffer.from(res.data));
    } catch { return null; }
}

async function buildCard({ senderName, receiverName, senderID, receiverID, amount, senderBalance, receiverBalance, time }) {
    const W = 680, H = 400;
    const canvas = createCanvas(W, H);
    const ctx    = canvas.getContext('2d');

    // ── خلفية ──
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0a0a0a');
    bg.addColorStop(1, '#111111');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── إطار أحمر متوهج ──
    ctx.shadowColor = '#ff3333';
    ctx.shadowBlur  = 20;
    ctx.strokeStyle = '#ff3333';
    ctx.lineWidth   = 3;
    roundRect(ctx, 5, 5, W - 10, H - 10, 18, null, '#ff3333');
    ctx.shadowBlur = 0;

    // ── هيدر ──
    const hGrad = ctx.createLinearGradient(0, 0, W, 0);
    hGrad.addColorStop(0, '#8b0000');
    hGrad.addColorStop(0.5, '#cc0000');
    hGrad.addColorStop(1, '#8b0000');
    roundRect(ctx, 5, 5, W - 10, 72, 16, hGrad, null);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('نظام التحويلات المالية', W / 2, 28);

    ctx.font = 'bold 30px Arial';
    ctx.fillText('💸 تم التحويل بنجاح', W / 2, 60);

    // ── المبلغ المحول ──
    roundRect(ctx, W / 2 - 130, 85, 260, 55, 12,
        'rgba(255,50,50,0.15)', 'rgba(255,50,50,0.5)');

    ctx.fillStyle = '#ff6666';
    ctx.font = '15px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('المبلغ المحول', W / 2, 105);

    ctx.fillStyle = '#ff3333';
    ctx.font = 'bold 26px Arial';
    ctx.shadowColor = '#ff3333';
    ctx.shadowBlur  = 10;
    ctx.fillText(`${amount.toLocaleString()} $`, W / 2, 130);
    ctx.shadowBlur = 0;

    // ── صور المرسل والمستقبل ──
    const [senderAvatar, receiverAvatar] = await Promise.all([
        fetchAvatar(senderID),
        fetchAvatar(receiverID),
    ]);

    // المرسل (يسار)
    const sX = 130, sY = 220;
    if (senderAvatar) {
        ctx.beginPath();
        ctx.arc(sX, sY, 52, 0, Math.PI * 2);
        ctx.strokeStyle = '#ff3333';
        ctx.lineWidth = 3;
        ctx.stroke();
        drawCircleImage(ctx, senderAvatar, sX, sY, 48);
    } else {
        ctx.beginPath();
        ctx.arc(sX, sY, 48, 0, Math.PI * 2);
        ctx.fillStyle = '#2d3748';
        ctx.fill();
    }

    ctx.fillStyle = '#ff6666';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('المرسل', sX, sY + 68);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(senderName, sX, sY + 88);
    ctx.fillStyle = '#a0aec0';
    ctx.font = '13px Arial';
    ctx.fillText(`المتبقي: ${senderBalance.toLocaleString()}$`, sX, sY + 106);

    // سهم في المنتصف
    ctx.fillStyle = '#ff3333';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('➜', W / 2, sY + 15);

    // المستقبل (يمين)
    const rX = W - 130, rY = 220;
    if (receiverAvatar) {
        ctx.beginPath();
        ctx.arc(rX, rY, 52, 0, Math.PI * 2);
        ctx.strokeStyle = '#00cc44';
        ctx.lineWidth = 3;
        ctx.stroke();
        drawCircleImage(ctx, receiverAvatar, rX, rY, 48);
    } else {
        ctx.beginPath();
        ctx.arc(rX, rY, 48, 0, Math.PI * 2);
        ctx.fillStyle = '#2d3748';
        ctx.fill();
    }

    ctx.fillStyle = '#68d391';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('المستقبل', rX, rY + 68);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(receiverName, rX, rY + 88);
    ctx.fillStyle = '#a0aec0';
    ctx.font = '13px Arial';
    ctx.fillText(`الرصيد: ${receiverBalance.toLocaleString()}$`, rX, rY + 106);

    // ── شريط سفلي ──
    roundRect(ctx, 5, H - 45, W - 10, 40, 10,
        'rgba(255,50,50,0.1)', 'rgba(255,50,50,0.3)');

    ctx.fillStyle = '#718096';
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`🕐 ${time}  •  ᎪᏆᎾ ᏴᎾᎢ`, W / 2, H - 20);

    return canvas.toBuffer('image/png');
}

module.exports.run = async function ({ api, event, args, Currencies, Users }) {
    const { threadID, messageID, senderID, messageReply } = event;

    // ── التحقق من الرد ──
    if (!messageReply) {
        return api.sendMessage(
            'ارد على رسالة الشخص اللي تبي تحول له.\nمثال: تحويل 500',
            threadID, messageID
        );
    }

    const receiverID = messageReply.senderID;

    if (receiverID === senderID) {
        return api.sendMessage('ما تقدر تحول لنفسك.', threadID, messageID);
    }

    // ── التحقق من المبلغ ──
    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount <= 0) {
        return api.sendMessage('اكتب مبلغ صحيح.\nمثال: تحويل 500', threadID, messageID);
    }

    if (amount < 10) {
        return api.sendMessage('الحد الأدنى للتحويل 10$.', threadID, messageID);
    }

    // ── التحقق من الرصيد ──
    const senderData   = await Currencies.getData(senderID);
    const senderWallet = senderData?.money || 0;

    if (senderWallet < amount) {
        return api.sendMessage(
            `رصيدك مو كافي.\nرصيدك: ${senderWallet.toLocaleString()}$\nالمبلغ: ${amount.toLocaleString()}$`,
            threadID, messageID
        );
    }

    // ── تنفيذ التحويل ──
    await Currencies.decreaseMoney(senderID,   amount);
    await Currencies.increaseMoney(receiverID, amount);

    // ── جلب الأرصدة الجديدة ──
    const newSenderData   = await Currencies.getData(senderID);
    const newReceiverData = await Currencies.getData(receiverID);
    const newSenderBal    = newSenderData?.money   || 0;
    const newReceiverBal  = newReceiverData?.money || 0;

    // ── جلب الأسماء ──
    let senderName = 'مجهول', receiverName = 'مجهول';
    try {
        const info  = await api.getUserInfo([senderID, receiverID]);
        senderName  = info[senderID]?.name   || 'مجهول';
        receiverName = info[receiverID]?.name || 'مجهول';
    } catch {}

    // ── الوقت ──
    const time = new Date().toLocaleString('ar-SA', {
        timeZone: 'Africa/Khartoum',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
    });

    // ── بناء الصورة ──
    try {
        fs.ensureDirSync(cacheDir);

        const imgBuffer = await buildCard({
            senderName,
            receiverName,
            senderID,
            receiverID,
            amount,
            senderBalance:   newSenderBal,
            receiverBalance: newReceiverBal,
            time,
        });

        const imgPath = path.join(cacheDir, `transfer-${Date.now()}.png`);
        fs.writeFileSync(imgPath, imgBuffer);

        await api.sendMessage(
            { attachment: fs.createReadStream(imgPath) },
            threadID,
            () => { try { fs.unlinkSync(imgPath); } catch {} }
        );

    } catch (err) {
        console.error('خطأ في التحويل:', err.message);
        // fallback نصي
        api.sendMessage(
            `✅ تم التحويل بنجاح\n💸 المبلغ: ${amount.toLocaleString()}$\n👤 من: ${senderName}\n👤 إلى: ${receiverName}`,
            threadID, messageID
        );
    }
};