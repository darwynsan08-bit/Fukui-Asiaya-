const fs = require('fs-extra');
const path = require('path');

module.exports.config = {
    name: "جنسي",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Fukui-Asiayaۦ٭ۦ٭",
    description: "تسجيل جنس العضو وحفظه مع اسمه",
    commandCategory: "عام",
    usages: "جنسي [ذكر / أنثى]",
    cooldowns: 5,
};

const dataPath = path.join(__dirname, '..', '..', 'data', 'genders.json');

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

function parseGender(input) {
    const male   = ["ذكر", "male", "m", "boy", "رجل", "ولد", "شاب"];
    const female = ["أنثى", "انثى", "female", "f", "girl", "بنت", "فتاة", "امرأة"];
    const cleaned = input.trim().toLowerCase();
    if (male.includes(cleaned))   return "ذكر";
    if (female.includes(cleaned)) return "أنثى";
    return null;
}

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    const data = loadData();

    if (!args || args.length === 0) {
        if (data[senderID]) {
            const u = data[senderID];
            const icon = u.gender === "ذكر" ? "👦" : "👧";
            return api.sendMessage(
`بياناتك:
👤 الاسم   : ${u.name}
${icon} الجنس  : ${u.gender}
📅 التاريخ : ${u.date}`,
                threadID, messageID);
        }

        return api.sendMessage(
`سجّل جنسك بهذه الطريقة:
👦 جنسي ذكر
👧 جنسي أنثى`,
            threadID, messageID);
    }

    const genderInput = args.join(" ").trim();
    const gender = parseGender(genderInput);

    if (!gender) {
        return api.sendMessage(
`مدخل غير صحيح، الخيارات المتاحة فقط:
👦 جنسي ذكر
👧 جنسي أنثى`,
            threadID, messageID);
    }

    let userName = "مجهول";
    try {
        const info = await api.getUserInfo(senderID);
        userName = info[senderID]?.name || "مجهول";
    } catch {}

    const isUpdate = !!data[senderID];
    const oldGender = isUpdate ? data[senderID].gender : null;

    if (isUpdate && oldGender === gender) {
        const icon = gender === "ذكر" ? "👦" : "👧";
        return api.sendMessage(
`أنت مسجل بالفعل كـ ${gender} ${icon}، لا يوجد تغيير في البيانات.`,
            threadID, messageID);
    }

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
        gender: gender,
        date: now,
        threadID: threadID
    };

    const saved = saveData(data);

    if (!saved) {
        return api.sendMessage(
`حدث خطأ أثناء الحفظ، حاول مرة أخرى لاحقاً.`,
            threadID, messageID);
    }

    return api.sendMessage(
`✅ تم تحديث الجنس بنجاح وحفظه! ويظهر في البطاقة بتاعت الهوية`,
        threadID, messageID);
};