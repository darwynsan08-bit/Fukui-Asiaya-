const fs = require('fs-extra');
const path = require('path');

module.exports.config = {
    name: "حيواني",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "لعبة الحيوانات الافتراضية",
    commandCategory: "العاب",
    usages: "حيواني [أمر]",
    cooldowns: 0,
};

const dataPath = path.join(__dirname, '..', '..', 'data', 'pets.json');

// ── الحيوانات المتاحة عند الإنشاء ──
const STARTER_PETS = {
    "قطة":    "🐱",
    "كلب":    "🐶",
    "أرنب":   "🐇",
    "أسد":    "🦁",
    "العنقاء": "🐦‍🔥",
};

// ── المتجر ──
const SHOP_ITEMS = {
    "درع":            { price: 300000000, emoji: "🛡️", desc: "يحميك من السرقة لمدة 24 ساعة - يتفعل تلقائياً" },
    "كيس نقاط":        { price: 150,        emoji: "💰", desc: "يعطيك 100-1000 نقطة عشوائية - كل 30 دقيقة" },
    "تذكرة مضاعفة":    { price: 200,        emoji: "🎫", desc: "استثمارك القادم 60%-90% - يتفعل تلقائياً" },
};

// ── أوقات الانتظار للأوامر (مللي ثانية) ──
const COOLDOWNS = {
    نوم:     20 * 60 * 1000,
    اطعام:   30 * 60 * 1000,
    تدريب:    60 * 60 * 1000,
    كيس:     30 * 60 * 1000,
};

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

function fmt(n) {
    return Math.floor(n).toLocaleString();
}

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

module.exports.HakimRun = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID, messageReply, mentions } = event;

    const data = loadData();
    const sub  = (args[0] || '').trim();

    // ════════════════════════════════════
    // ── دليل اللعبة ──
    // ════════════════════════════════════
    if (sub === 'دليل') {
        return api.sendMessage(
`🐾 دليل لعبة الحيوانات

🌟 البداية
↢ انشاء حيوان | حيواني | حذف حيواني

💰 كسب النقاط
↢ نوم حيواني (20د) | جلوس حيواني
↢ اطعام حيواني (30د) | تدريب حيواني (ساعة)

🎲 المجازفة
↢ استثمار قوتي - يستثمر كل نقاطك
↢ حظ قوتي [رقم] - ربح/خسارة

⚔️🥷 القتال
↢ هجوم (بالرد) | سرقة (بالرد)
↢ توب الحيوانات

🛒 المتجر
↢ متجر | شراء آيتم | آيتماتي
↢ شراء حيوان | تبرع

🌟 الابتكار والتطوير
↢ ابتكار [اسم] [إيموجي]
  مثال: ابتكار بطة 🐤
↢ تطوير - يطور حيوانك لفل أعلى

🛡️ الآيتمات
💰 كيس نقاط 150
🛡️ درع 300000000 (24 ساعة)
🎫 تذكرة مضاعفة 200`,
            threadID, messageID
        );
    }

    // ════════════════════════════════════
    // ── إنشاء حيوان (أمر منفصل: "انشاء حيوان") ──
    // ════════════════════════════════════
    if (args[0] === 'انشاء' && args[1] === 'حيوان') {
        if (data[senderID]) {
            return api.sendMessage(`عندك حيوان بالفعل: ${data[senderID].emoji} ${data[senderID].type}`, threadID, messageID);
        }
        return api.sendMessage(
`🐾 اختر حيوانك:
🐱 قطة
🐶 كلب
🐇 أرنب
🦁 أسد
🐦‍🔥 العنقاء

اكتب اسم الحيوان فقط`,
            threadID, messageID
        );
    }

    // ── اختيار نوع الحيوان (الرسالة بس اسم الحيوان) ──
    if (STARTER_PETS[sub] && args.length === 1 && !data[senderID]) {
        const type  = sub;
        const emoji = STARTER_PETS[type];

        data[senderID] = {
            type,
            emoji,
            points: 5,
            items: {},
            shield: 0,
            createdAt: Date.now(),
            cooldowns: {},
            level: 1,
        };
        saveData(data);

        return api.sendMessage(
`${emoji} تم إنشاء حيوانك!
↢ النوع: ${type}
↢ نقاط البداية: 5`,
            threadID, messageID
        );
    }

    // ── حذف حيواني ──
    if (sub === 'حذف' && args[1] === undefined && args[0] === 'حذف') {
        // معالجة خاصة بالأسفل
    }
    if (args[0] === 'حذف' || (args[0] === 'حذف' && args[1] === 'حيواني')) {
        if (!data[senderID]) return api.sendMessage('ما عندك حيوان أصلاً.', threadID, messageID);
        delete data[senderID];
        saveData(data);
        return api.sendMessage('تم حذف حيوانك.', threadID, messageID);
    }

    // ════════════════════════════════════
    // ── المتجر ──
    // ════════════════════════════════════
    if (sub === 'متجر') {
        const currData = await Currencies.getData(senderID);
        const points = currData?.money || 0;

        let shopText = '🛒 متجر الآيتمات:\n\n';
        for (const [name, item] of Object.entries(SHOP_ITEMS)) {
            shopText += `${item.emoji} ${name} ➤ ${fmt(item.price)} نقطة\n   ↢ ${item.desc}\n\n`;
        }
        shopText += `↢ نقاطك: ${fmt(points)}\n\nللشراء: شراء آيتم [الاسم]`;

        return api.sendMessage(shopText, threadID, messageID);
    }

    // ── شراء آيتم ──
    if (args[0] === 'شراء' && args[1] === 'آيتم') {
        if (!data[senderID]) return api.sendMessage('لازم تنشئ حيوان أول.', threadID, messageID);

        const itemName = args.slice(2).join(' ').trim();
        const item = SHOP_ITEMS[itemName];
        if (!item) return api.sendMessage('هذا الآيتم غير موجود في المتجر.', threadID, messageID);

        const currData = await Currencies.getData(senderID);
        const points   = currData?.money || 0;

        if (points < item.price) {
            return api.sendMessage(`نقاطك غير كافية.\nالسعر: ${fmt(item.price)}\nنقاطك: ${fmt(points)}`, threadID, messageID);
        }

        await Currencies.decreaseMoney(senderID, item.price);
        const newBalance = (await Currencies.getData(senderID))?.money || 0;

        const pet = data[senderID];
        pet.items[itemName] = (pet.items[itemName] || 0) + 1;

        // تفعيل فوري للآيتمات التلقائية
        let resultMsg = '';
        if (itemName === 'درع') {
            pet.shield = Date.now() + (24 * 60 * 60 * 1000);
            pet.items['درع'] -= 1;
            resultMsg = `🛡️ تم شراء وتفعيل الدرع!\n↢ محمي من السرقة لمدة 24 ساعة\n↢ نقاطك: ${fmt(newBalance)}`;
        } else if (itemName === 'تذكرة مضاعفة') {
            pet.boostActive = true;
            pet.items['تذكرة مضاعفة'] -= 1;
            resultMsg = `🎫 تم شراء وتفعيل تذكرة المضاعفة!\n↢ استثمارك القادم 60%-90%\n↢ نقاطك: ${fmt(newBalance)}`;
        } else if (itemName === 'كيس نقاط') {
            resultMsg = `💰 تم شراء كيس النقاط!\n↢ استخدمه بكتابة: استخدام كيس نقاط\n↢ نقاطك: ${fmt(newBalance)}`;
        }

        saveData(data);
        return api.sendMessage(resultMsg, threadID, messageID);
    }

    // ── استخدام كيس نقاط ──
    if (args[0] === 'استخدام' && args.slice(1).join(' ') === 'كيس نقاط') {
        if (!data[senderID]) return api.sendMessage('لازم تنشئ حيوان أول.', threadID, messageID);
        const pet = data[senderID];

        if (!pet.items['كيس نقاط'] || pet.items['كيس نقاط'] <= 0) {
            return api.sendMessage('ما عندك كيس نقاط، اشتري واحد من المتجر.', threadID, messageID);
        }

        const now = Date.now();
        const lastUse = pet.cooldowns['كيس'] || 0;
        if (now - lastUse < COOLDOWNS.كيس) {
            const remain = Math.ceil((COOLDOWNS.كيس - (now - lastUse)) / 60000);
            return api.sendMessage(`كيس النقاط على فترة انتظار، باقي ${remain} دقيقة.`, threadID, messageID);
        }

        const reward = randomBetween(100, 1000);
        await Currencies.increaseMoney(senderID, reward);
        pet.items['كيس نقاط'] -= 1;
        pet.cooldowns['كيس'] = now;
        saveData(data);

        return api.sendMessage(`💰 فتحت كيس النقاط وحصلت على ${fmt(reward)} نقطة!`, threadID, messageID);
    }

    // ── آيتماتي ──
    if (sub === 'آيتماتي') {
        if (!data[senderID]) return api.sendMessage('ما عندك حيوان أصلاً.', threadID, messageID);
        const pet = data[senderID];
        const itemsList = Object.entries(pet.items || {}).filter(([, c]) => c > 0);

        if (itemsList.length === 0) return api.sendMessage('ما عندك آيتمات.', threadID, messageID);

        let txt = '🎒 آيتماتك:\n\n';
        for (const [name, count] of itemsList) {
            const emoji = SHOP_ITEMS[name]?.emoji || '📦';
            txt += `${emoji} ${name}: ${count}\n`;
        }
        return api.sendMessage(txt, threadID, messageID);
    }

    // ════════════════════════════════════
    // ── عرض الحيوان (حيواني بدون args) ──
    // ════════════════════════════════════
    if (!sub) {
        const pet = data[senderID];
        if (!pet) {
            return api.sendMessage('ما عندك حيوان! اكتب انشاء حيوان', threadID, messageID);
        }

        const currData = await Currencies.getData(senderID);
        const points   = currData?.money || 0;

        const hasShield = pet.shield && pet.shield > Date.now();
        const itemCount = Object.values(pet.items || {}).reduce((a, b) => a + b, 0);

        const isAwake = !pet.sleepUntil || pet.sleepUntil < Date.now();
        const status  = isAwake ? 'مستيقظ ✨' : 'نايم 😴';

        return api.sendMessage(
`${pet.emoji} حيوانك: ${pet.type}
⚡ نقاطك: ${fmt(points)}
😴 الحالة: ${status}
🎒 الآيتمات: ${itemCount}
🛡️ ${hasShield ? '✅' : '❌'}`,
            threadID, messageID
        );
    }

    // ════════════════════════════════════
    // ── باقي الأوامر البسيطة (بدون تفاصيل كتيرة) ──
    // ════════════════════════════════════

    if (!data[senderID]) {
        return api.sendMessage('ما عندك حيوان! اكتب انشاء حيوان', threadID, messageID);
    }
    const pet = data[senderID];

    // نوم
    if (sub === 'نوم') {
        const now = Date.now();
        if (pet.cooldowns['نوم'] && now - pet.cooldowns['نوم'] < COOLDOWNS.نوم) {
            const remain = Math.ceil((COOLDOWNS.نوم - (now - pet.cooldowns['نوم'])) / 60000);
            return api.sendMessage(`حيوانك تعبان، استريح ${remain} دقيقة كمان.`, threadID, messageID);
        }
        const reward = randomBetween(50, 200);
        await Currencies.increaseMoney(senderID, reward);
        pet.cooldowns['نوم'] = now;
        saveData(data);
        return api.sendMessage(`😴 نام حيوانك وكسب ${fmt(reward)} نقطة.`, threadID, messageID);
    }

    // جلوس
    if (sub === 'جلوس') {
        const reward = randomBetween(20, 80);
        await Currencies.increaseMoney(senderID, reward);
        return api.sendMessage(`🪑 جلس حيوانك وكسب ${fmt(reward)} نقطة.`, threadID, messageID);
    }

    // اطعام
    if (sub === 'اطعام') {
        const now = Date.now();
        if (pet.cooldowns['اطعام'] && now - pet.cooldowns['اطعام'] < COOLDOWNS.اطعام) {
            const remain = Math.ceil((COOLDOWNS.اطعام - (now - pet.cooldowns['اطعام'])) / 60000);
            return api.sendMessage(`حيوانك شبعان، رجع بعد ${remain} دقيقة.`, threadID, messageID);
        }
        const reward = randomBetween(80, 300);
        await Currencies.increaseMoney(senderID, reward);
        pet.cooldowns['اطعام'] = now;
        saveData(data);
        return api.sendMessage(`🍖 أكل حيوانك وكسب ${fmt(reward)} نقطة.`, threadID, messageID);
    }

    // تدريب
    if (sub === 'تدريب') {
        const now = Date.now();
        if (pet.cooldowns['تدريب'] && now - pet.cooldowns['تدريب'] < COOLDOWNS.تدريب) {
            const remain = Math.ceil((COOLDOWNS.تدريب - (now - pet.cooldowns['تدريب'])) / 60000);
            return api.sendMessage(`حيوانك متعب من التدريب، رجع بعد ${remain} دقيقة.`, threadID, messageID);
        }
        const reward = randomBetween(150, 500);
        await Currencies.increaseMoney(senderID, reward);
        pet.cooldowns['تدريب'] = now;
        saveData(data);
        return api.sendMessage(`💪 تدرب حيوانك وكسب ${fmt(reward)} نقطة.`, threadID, messageID);
    }

    // استثمار قوتي
    if (sub === 'استثمار' && args[1] === 'قوتي') {
        const currData = await Currencies.getData(senderID);
        const points   = currData?.money || 0;
        if (points <= 0) return api.sendMessage('ما عندك نقاط تستثمرها.', threadID, messageID);

        const minPercent = pet.boostActive ? 60 : -50;
        const maxPercent = pet.boostActive ? 90 : 80;
        const percent    = randomBetween(minPercent, maxPercent);
        const change     = Math.floor(points * (percent / 100));

        if (change >= 0) await Currencies.increaseMoney(senderID, change);
        else await Currencies.decreaseMoney(senderID, Math.abs(change));

        if (pet.boostActive) { pet.boostActive = false; saveData(data); }

        const newBalance = (await Currencies.getData(senderID))?.money || 0;
        return api.sendMessage(
            `${change >= 0 ? '📈' : '📉'} استثمارك ${change >= 0 ? 'نجح' : 'فشل'} (${percent}%)\nنقاطك الآن: ${fmt(newBalance)}`,
            threadID, messageID
        );
    }

    // حظ قوتي
    if (sub === 'حظ' && args[1] === 'قوتي') {
        const bet = parseInt(args[2]);
        if (isNaN(bet) || bet <= 0) return api.sendMessage('اكتب رقم صحيح.\nمثال: حظ قوتي 100', threadID, messageID);

        const currData = await Currencies.getData(senderID);
        const points   = currData?.money || 0;
        if (points < bet) return api.sendMessage('نقاطك غير كافية.', threadID, messageID);

        const win = Math.random() < 0.45;
        if (win) {
            await Currencies.increaseMoney(senderID, bet);
            return api.sendMessage(`🎲 ربحت! +${fmt(bet)} نقطة`, threadID, messageID);
        } else {
            await Currencies.decreaseMoney(senderID, bet);
            return api.sendMessage(`🎲 خسرت! -${fmt(bet)} نقطة`, threadID, messageID);
        }
    }

    // هجوم
    if (sub === 'هجوم') {
        if (!messageReply) return api.sendMessage('رد على رسالة الشخص اللي تبي تهاجمه.', threadID, messageID);
        const targetID = messageReply.senderID;
        if (!data[targetID]) return api.sendMessage('هذا الشخص ما عنده حيوان.', threadID, messageID);

        const win = Math.random() < 0.5;
        const amount = randomBetween(50, 300);

        if (win) {
            await Currencies.decreaseMoney(targetID, amount).catch(() => {});
            await Currencies.increaseMoney(senderID, amount);
            return api.sendMessage(`⚔️ هاجمت ونجحت! سرقت ${fmt(amount)} نقطة.`, threadID, messageID);
        } else {
            return api.sendMessage('⚔️ هاجمت بس فشلت!', threadID, messageID);
        }
    }

    // سرقة
    if (sub === 'سرقة') {
        if (!messageReply) return api.sendMessage('رد على رسالة الشخص اللي تبي تسرقه.', threadID, messageID);
        const targetID = messageReply.senderID;
        const targetPet = data[targetID];
        if (!targetPet) return api.sendMessage('هذا الشخص ما عنده حيوان.', threadID, messageID);

        if (targetPet.shield && targetPet.shield > Date.now()) {
            return api.sendMessage('🛡️ هذا الشخص محمي بدرع، ما تقدر تسرقه.', threadID, messageID);
        }

        const win = Math.random() < 0.4;
        const amount = randomBetween(30, 200);

        if (win) {
            await Currencies.decreaseMoney(targetID, amount).catch(() => {});
            await Currencies.increaseMoney(senderID, amount);
            return api.sendMessage(`🥷 نجحت السرقة! أخذت ${fmt(amount)} نقطة.`, threadID, messageID);
        } else {
            return api.sendMessage('🥷 فشلت السرقة!', threadID, messageID);
        }
    }

    // توب الحيوانات
    if (sub === 'توب' && args[1] === 'الحيوانات') {
        const allUsers = Object.entries(data);
        if (allUsers.length === 0) return api.sendMessage('لا يوجد حيوانات مسجلة بعد.', threadID, messageID);

        let txt = '🏆 توب الحيوانات:\n\n';
        let count = 0;
        for (const [id, p] of allUsers.slice(0, 10)) {
            count++;
            let name = 'مجهول';
            try {
                const info = await api.getUserInfo(id);
                name = info[id]?.name || 'مجهول';
            } catch {}
            txt += `${count}. ${p.emoji} ${name} - ${p.type}\n`;
        }
        return api.sendMessage(txt, threadID, messageID);
    }

    // شراء حيوان (تطوير لحيوان جديد بنقاط)
    if (args[0] === 'شراء' && args[1] === 'حيوان') {
        return api.sendMessage('ميزة شراء حيوان جديد قريباً.', threadID, messageID);
    }

    // تبرع
    if (sub === 'تبرع') {
        if (!messageReply) return api.sendMessage('رد على رسالة الشخص اللي تبي تتبرع له.', threadID, messageID);
        const amount = parseInt(args[1]);
        if (isNaN(amount) || amount <= 0) return api.sendMessage('اكتب مبلغ صحيح.\nمثال: تبرع 100', threadID, messageID);

        const currData = await Currencies.getData(senderID);
        if ((currData?.money || 0) < amount) return api.sendMessage('نقاطك غير كافية.', threadID, messageID);

        const targetID = messageReply.senderID;
        await Currencies.decreaseMoney(senderID, amount);
        await Currencies.increaseMoney(targetID, amount);
        return api.sendMessage(`💝 تبرعت بـ ${fmt(amount)} نقطة.`, threadID, messageID);
    }

    // ابتكار
    if (sub === 'ابتكار') {
        const name  = args[1];
        const emoji = args[2];
        if (!name || !emoji) return api.sendMessage('اكتب الاسم والإيموجي.\nمثال: ابتكار بطة 🐤', threadID, messageID);

        pet.type  = name;
        pet.emoji = emoji;
        saveData(data);
        return api.sendMessage(`✨ تم ابتكار حيوان جديد: ${emoji} ${name}`, threadID, messageID);
    }

    // تطوير
    if (sub === 'تطوير') {
        const currData = await Currencies.getData(senderID);
        const points   = currData?.money || 0;
        const cost = pet.level * 1000;

        if (points < cost) return api.sendMessage(`تحتاج ${fmt(cost)} نقطة للتطوير.`, threadID, messageID);

        await Currencies.decreaseMoney(senderID, cost);
        pet.level += 1;
        saveData(data);
        return api.sendMessage(`🌟 تطور حيوانك إلى المستوى ${pet.level}!`, threadID, messageID);
    }

    // أمر غير معروف
    return api.sendMessage('أمر غير معروف، اكتب "حيواني دليل" لمعرفة كل الأوامر.', threadID, messageID);
};