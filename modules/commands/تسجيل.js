const fs = require('fs-extra');
const path = require('path');

module.exports.config = {
    name: "تسجيل",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "تسجيل الأعضاء في قاعدة بيانات البوت",
    commandCategory: "عام",
    usages: "تسجيل [اسمك]",
    cooldowns: 5,
};

const dataPath = path.join(__dirname, '..', '..', 'data', 'registered_users.json');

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
📅 التاريخ : ${data[senderID].date}`,
                threadID, messageID);
        }
        return api.sendMessage(
`لتسجيل اسمك اكتب:
تسجيل [اسمك]`,
            threadID, messageID);
    }

    const name = args.join(" ").trim();

    if (name.length < 2)
        return api.sendMessage("الاسم قصير جداً، اكتب اسم صحيح من حرفين فأكثر.", threadID, messageID);

    if (name.length > 40)
        return api.sendMessage("الاسم طويل جداً، الحد الأقصى 40 حرف.", threadID, messageID);

    if (data[senderID])
        return api.sendMessage(`أنت مسجل بالفعل باسم: ${data[senderID].name}`, threadID, messageID);

    const now = new Date().toLocaleString('ar-SA', {
        timeZone: 'Africa/Khartoum',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });

    data[senderID] = {
        name: name,
        userID: senderID,
        date: now,
        threadID: threadID
    };

    const saved = saveData(data);

    if (!saved)
        return api.sendMessage("حدث خطأ أثناء التسجيل، حاول مرة أخرى لاحقاً.", threadID, messageID);

    return api.sendMessage("تم تسجيلك بنجاح ✅", threadID, messageID);
};