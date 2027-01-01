const TIMEOUT_DURATION = 2 * 60 * 1000;

module.exports.config = {
    name: "قتال",
    version: "3.1.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "قاتل صديقك - رد على رسالته وابدأ المعركة",
    commandCategory: "العاب",
    usages: "قتال [@منشن أو رد على رسالة]",
    cooldowns: 5,
};

const FORMS = {
    "shadow": { name: "ملك الظل",      skill: "جيش الظلال",      dmg: [60, 80] },
    "zombie": { name: "قائد الزومبي",  skill: "العدوى المميتة",  dmg: [50, 70] },
    "dragon": { name: "ملك التنانين",  skill: "لهب الجحيم",      dmg: [70, 90] },
    "angel":  { name: "الملاك الساقط", skill: "حكم السماء",      dmg: [65, 85] },
    "cyborg": { name: "ملك الجحيم",    skill: "الجحيم البنفسجي", dmg: [0, 100] }
};

function bar(val, max) {
    const size = 8;
    const filled = Math.round((val / max) * size);
    return "▰".repeat(filled) + "▱".repeat(size - filled);
}

function ui(game, log = "🔥 المعركة مشتعلة!") {
    const { p1, p2 } = game;
    const turnName = game.turn === p1.id ? p1.name : p2.name;
    const p1Title = p1.form ? ` [${p1.form.name}]` : "";
    const p2Title = p2.form ? ` [${p2.form.name}]` : "";

    return `╭── ⚔️ BATTLE ⚔️ ──╮
 👤 ${p1.name}${p1Title}
 ❤️ ${bar(p1.hp, 100)} «${p1.hp}»
 ⚡ ${bar(p1.mp, 100)} «${p1.mp}%»
      🆚
 👤 ${p2.name}${p2Title}
 ❤️ ${bar(p2.hp, 100)} «${p2.hp}»
 ⚡ ${bar(p2.mp, 100)} «${p2.mp}%»
╰──────────────╯
📜 ${log}
⏳ الدور: ${turnName}

الأوامر: هجوم | دفاع | شحن | مهارة | علاج | تحول | التميت | استسلام`;
}

function resetTimer(api, threadID) {
    if (!global.client.animeFights) return;
    const game = global.client.animeFights.get(threadID);
    if (!game) return;
    if (game.timer) clearTimeout(game.timer);
    game.timer = setTimeout(() => {
        if (game.lastMessageID) {
            try { api.unsendMessage(game.lastMessageID); } catch {}
        }
        global.client.animeFights.delete(threadID);
        api.sendMessage("⌛ انتهى وقت المعركة لعدم التفاعل.", threadID);
    }, TIMEOUT_DURATION);
}

async function getName(uid, api) {
    try {
        const info = await api.getUserInfo(uid);
        if (info?.[uid]?.name) return info[uid].name;
    } catch {}
    return "لاعب مجهول";
}

module.exports.run = async function ({ api, event }) {
    const { threadID, senderID, mentions, messageReply } = event;

    if (!global.client.animeFights)
        global.client.animeFights = new Map();

    if (global.client.animeFights.has(threadID))
        return api.sendMessage("⚠️ توجد معركة جارية بالفعل!", threadID);

    let opponentID = null;

    if (messageReply) {
        const botID = global.botID || global.client?.botID;
        if (botID && messageReply.senderID === botID)
            return api.sendMessage("❌ لا تقدر تقاتل البوت! منشن أو رد على شخص.", threadID);
        opponentID = messageReply.senderID;
    } else if (Object.keys(mentions).length > 0) {
        const mentionedID = Object.keys(mentions)[0];
        const botID = global.botID || global.client?.botID;
        if (botID && mentionedID === botID)
            return api.sendMessage("❌ لا تقدر تقاتل البوت! منشن شخص ثاني.", threadID);
        opponentID = mentionedID;
    }

    if (!opponentID)
        return api.sendMessage("❌ منشن أو رد على شخص للقتال!\nمثال: -قتال @اسم", threadID);

    if (opponentID === senderID)
        return api.sendMessage("🗿 لا يمكنك قتال نفسك.", threadID);

    const [senderName, opponentName] = await Promise.all([
        getName(senderID, api),
        getName(opponentID, api)
    ]);

    const game = {
        p1: { id: senderID,   name: senderName,   hp: 100, mp: 0, guard: false, form: null },
        p2: { id: opponentID, name: opponentName,  hp: 100, mp: 0, guard: false, form: null },
        turn: Math.random() < 0.5 ? senderID : opponentID,
        active: true,
        timer: null,
        lastMessageID: null
    };

    global.client.animeFights.set(threadID, game);
    resetTimer(api, threadID);

    api.sendMessage(ui(game, "🔔 بدأت المعركة!"), threadID, (err, info) => {
        if (!err && info) {
            game.lastMessageID = info.messageID;
            global.client.handleReply.push({
                name: "قتال",
                messageID: info.messageID,
                author: game.turn,
                threadID
            });
        }
    });
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
    const { threadID, senderID, body } = event;

    const game = global.client.animeFights?.get(threadID);
    if (!game) return;

    if (senderID !== game.turn) return;

    const attacker = senderID === game.p1.id ? game.p1 : game.p2;
    const defender  = attacker === game.p1    ? game.p2 : game.p1;

    let log = "";
    let damage = 0;
    let mpGain = 0;
    let healed = false;
    let validAction = false;

    attacker.guard = false;

    if (/استسلام|surrender/i.test(body)) {
        if (game.timer) clearTimeout(game.timer);
        if (game.lastMessageID) { try { api.unsendMessage(game.lastMessageID); } catch {} }
        global.client.animeFights.delete(threadID);
        return api.sendMessage(
            `🏳️ ${attacker.name} استسلم بخزي!\n👑 الفائز: ${defender.name}`,
            threadID
        );
    }
    else if (/هجوم|punch/i.test(body)) {
        damage = Math.floor(Math.random() * 10) + 10;
        mpGain = 15;
        log = `👊 ${attacker.name} هاجم بقوة!`;
        validAction = true;
    }
    else if (/دفاع|defend/i.test(body)) {
        attacker.guard = true;
        mpGain = 10;
        log = `🛡️ ${attacker.name} في وضع الدفاع!`;
        validAction = true;
    }
    else if (/شحن|charge/i.test(body)) {
        mpGain = 35;
        log = `🔋 ${attacker.name} يشحن طاقته!`;
        validAction = true;
    }
    else if (/علاج|heal/i.test(body)) {
        if (attacker.mp < 30)
            return api.sendMessage("⚠️ تحتاج 30% طاقة للعلاج!", threadID);
        attacker.mp -= 30;
        const healAmount = Math.floor(Math.random() * 20) + 20;
        attacker.hp = Math.min(100, attacker.hp + healAmount);
        healed = true;
        log = `💊 ${attacker.name} عالج نفسه (+${healAmount} HP)!`;
        validAction = true;
    }
    else if (/تحول|transform/i.test(body)) {
        if (attacker.form)
            return api.sendMessage("⚠️ أنت متحول بالفعل!", threadID);
        if (attacker.hp > 50)
            return api.sendMessage("⚠️ يجب أن يكون دمك أقل من 50% للتحول!", threadID);
        if (attacker.mp < 100)
            return api.sendMessage("⚠️ تحتاج شحن كامل (100%) للتحول!", threadID);
        const formKeys = Object.keys(FORMS);
        const form = FORMS[formKeys[Math.floor(Math.random() * formKeys.length)]];
        attacker.form = form;
        attacker.mp = 50;
        attacker.hp = 100;
        healed = true;
        log = `🌀 ${attacker.name} تحول إلى ${form.name}!\n💉 تم شفاء الدم بالكامل!`;
        validAction = true;
    }
    else if (/مهارة|skill/i.test(body)) {
        if (attacker.form) {
            if (attacker.mp < 40)
                return api.sendMessage("⚠️ تحتاج 40% طاقة لمهارة التحول!", threadID);
            attacker.mp -= 40;
            const dmgRange = attacker.form.dmg;
            damage = Math.floor(Math.random() * (dmgRange[1] - dmgRange[0])) + dmgRange[0];
            log = `☄️ ${attacker.form.skill}!! (${attacker.form.name})`;
        } else {
            if (attacker.mp < 30)
                return api.sendMessage("⚠️ لا تملك طاقة كافية!", threadID);
            attacker.mp -= 30;
            damage = Math.floor(Math.random() * 20) + 25;
            log = `🔥 مهارة أنمي مدمرة!`;
        }
        validAction = true;
    }
    else if (/التميت|ultimate/i.test(body)) {
        if (attacker.mp < 100)
            return api.sendMessage("⚠️ الألتميت غير جاهز! شحّن حتى 100%", threadID);
        attacker.mp = 0;
        damage = Math.floor(Math.random() * 30) + 50;
        log = `🌟 ألتميت أسطوري!!!`;
        validAction = true;
    }

    if (!validAction) {
        return api.sendMessage(
            "⚠️ أمر غير معروف!\nالأوامر: هجوم | دفاع | شحن | مهارة | علاج | تحول | التميت | استسلام",
            threadID
        );
    }

    if (damage > 0 && Math.random() < 0.2) {
        damage = Math.floor(damage * 1.5);
        log += " 🎯 ضربة حرجة!";
    }

    if (defender.guard && damage > 0) {
        damage = Math.floor(damage / 2);
        log += " (صد الدفاع نصف الضرر)";
    }

    if (!healed && damage > 0) defender.hp = Math.max(0, defender.hp - damage);
    attacker.mp = Math.min(100, attacker.mp + mpGain);

    if (game.lastMessageID) { try { api.unsendMessage(game.lastMessageID); } catch {} }

    if (defender.hp <= 0) {
        if (game.timer) clearTimeout(game.timer);
        global.client.animeFights.delete(threadID);
        return api.sendMessage(
            `💀 ${attacker.name} سحق ${defender.name}!\n🏆 معركة أسطورية!\n\nᎪᏆᎾ ᏴᎾᎢ`,
            threadID
        );
    }

    game.turn = defender.id;
    resetTimer(api, threadID);

    api.sendMessage(ui(game, log), threadID, (err, info) => {
        if (!err && info) {
            game.lastMessageID = info.messageID;
            global.client.handleReply.push({
                name: "قتال",
                messageID: info.messageID,
                author: game.turn,
                threadID
            });
        }
    });
};
