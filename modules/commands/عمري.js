const fs = require('fs-extra');
const path = require('path');

module.exports.config = {
    name: "عمري",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "تسجيل عمر العضو وحفظه مع اسمه",
    commandCategory: "عام",
    usages: "عمري [العمر]",
    cooldowns: 5,
};

const dataPath = path.join(__dirname, '..', '..', 'data', 'ages.json');

function loadData() {
    try {
        fs.ensureDirSync(path.dirname(dataPath));
        if (!fs.existsSync(dataPath)) {
            fs.writeJsonSync(dataPath, {}, { spaces: 2 });
            return {};
        }
        return fs.readJsonSync(dataPath);
    } catch {
        return {};
    }
}

function saveData(data) {
    try {
        fs.ensureDirSync(path.dirname(dataPath));
        fs.writeJsonSync(dataPath, data, { spaces: 2 });
        return true;
    } catch {
        return false;
    }
}

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    const data = loadData();

    if (!args || args.length === 0) {
        if (data[senderID]) {
            return api.sendMessage(
`بياناتك:
👤 الاسم   : ${data[senderID].name}
🎂 العمر   : ${data[senderID].age} سنة
📅 التاريخ : ${data[senderID].date}`,
                threadID, messageID);
        }
        return api.sendMessage(
`سجّل عمرك بهذه الطريقة:
عمري [العمر]`,
            threadID, messageID);
    }

    const ageInput = args[0].trim();
    const age = parseInt(ageInput);

    if (isNaN(age) || ageInput !== String(age))
        return api.sendMessage("العمر يجب أن يكون رقماً صحيحاً، مثال: عمري 20", threadID, messageID);

    if (age < 5 || age > 100)
        return api.sendMessage("العمر يجب أن يكون بين 5 و 100.", threadID, messageID);

    let userName = "مجهول";
    try {
        const info = await api.getUserInfo(senderID);
        userName = info[senderID]?.name || "مجهول";
    } catch {}

    const now = new Date().toLocaleString('ar-SA', {
        timeZone: 'Africa/Khartoum',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });

    data[senderID] = {
        name: userName,
        userID: senderID,
        age: age,
        date: now,
        threadID: threadID
    };

    const saved = saveData(data);

    if (!saved)
        return api.sendMessage("حدث خطأ أثناء الحفظ، حاول مرة أخرى لاحقاً.", threadID, messageID);

    return api.sendMessage(`✅ تم تحديث عمرك إلى ${age} سنة بنجاح وحفظه في السجلات!`, threadID, messageID);
};