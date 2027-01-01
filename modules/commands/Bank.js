module.exports.config = {
  name: "بنك",
  version: "0.0.1",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "",
  commandCategory: "الاموال",
  usages: "سحب/ايداع/عرض/تسجيل/منح",
  cooldowns: 0,
  dependencies: {
    "fs-extra": "",
    "request": "",
    "axios": ""
  },
  envConfig: {
    APIKEY: "chinhdz"
  }  
};

module.exports.onLoad = async () => {
  const { existsSync, writeFileSync, mkdirSync } = require("fs-extra")
  const { join } = require("path")
  const dir = __dirname + `/banking`;
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const pathData = join(__dirname + '/banking/banking.json');
  if (!existsSync(pathData)) return writeFileSync(pathData, "[]", "utf-8"); 
  return;
}

module.exports.run = async function({ api, event, args, Currencies }) {
  const { threadID, messageID, senderID } = event;
  const { readFileSync, writeFileSync } = require("fs-extra")
  const { join } = require("path")
  const pathData = join(__dirname + '/banking/banking.json');
  const user = require('./banking/banking.json');
  const timeIM = 60*60
  const laisuat = 0.05
  const moneyInput = parseInt(args[1])

  // تسجيل الحساب
  if(args[0] == 'تسجيل' || args[0] == 'register') {
    if (!user.find(i => i.senderID == senderID)) {
      var add = { senderID: senderID,  money: 0 }
      user.push(add);
      writeFileSync(pathData, JSON.stringify(user, null, 2));
      return api.sendMessage(`[ بنك سيستا ] » لقد قمت بالتسجيل بنجاح \n قم بإيداع 200 دولار على الأقل لجني الأرباح💰`, threadID, messageID)
    } else return api.sendMessage(`[ بنك سيستا ] » لديك بالفعل حساب على نظام البنك 🏦`, threadID, messageID)
  }

  // عرض الرصيد
  if(args[0] == 'check' || args[0] == 'عرض') {
    if (!user.find(i => i.senderID == senderID)) return api.sendMessage('[ بنك سيستا ] » انت مل مسجل بالبنك سجل وتعال 🏦', threadID, messageID)
    else { 
      var userData = user.find(i => i.senderID == senderID);
      return api.sendMessage(`[ بنك سيستا ] » المبلغ الذي تودع به بنك سيستا هو: ${userData.money}$\n\n💷 الفائده: +${laisuat}% كل ${timeIM/60} دقيقة`, threadID, messageID)
    }
  } 

  // إيداع
  if(args[0] == 'ايداع' || args[0] == 'send') {
    if (!args[1] || isNaN(args[1]) || parseInt(args[1]) < 50) return api.sendMessage("[ بنك سيستا ] »يجب أن يكون مبلغ الإيداع رقمًا واحدًا وأكبر من 50 دولارًا 💰", threadID, messageID);
    if (!user.find(i => i.senderID == senderID)) return api.sendMessage('[ بنك سيستا ] »  اكتب (بنك تسجيل) حتى تسجل بالبنك وتعرض فلوسك + نسبة الفئدة 💰', threadID, messageID)
    else { 
      let balance = (await Currencies.getData(senderID)).money;
      if(balance < moneyInput) return api.sendMessage(`[ بنك سيستا ] » رصيدك غير كاف ${moneyInput} للإيداع في بنك سيستا 💰 `, threadID, messageID)
      var userData = user.find(i => i.senderID == senderID);
      var money = userData.money;
      userData.money = parseInt(money) + parseInt(moneyInput)
      writeFileSync(pathData, JSON.stringify(user, null, 2));
      await Currencies.decreaseMoney(senderID, parseInt(moneyInput));
      return api.sendMessage(`[ بنك سيستا ] » لقد قمت بأيداع  ${moneyInput}$ في بنك سيستا\n\n💷 الفائده: +${laisuat}% في ${timeIM/60} دقيقة`, threadID, messageID)
    }
  }

  // سحب
  if(args[0] == 'rút' || args[0] == 'سحب') { 
    if (!args[1] || isNaN(args[1]) || parseInt(args[1]) < 50) return api.sendMessage("[ بنك سيستا ] » لازم تكتب رقم واكثر من 50 دولار . ", threadID, messageID);
    if (!user.find(i => i.senderID == senderID)) return api.sendMessage('[ بنك سيستا ] »  اكتب (بنك تسجيل) حتى تسجل بالبنك وتعرض فلوسك + نسبة الفئدة 💰', threadID, messageID)
    else {  
      var userData = user.find(i => i.senderID == senderID); 
      var money = userData.money;
      if(parseInt(money) < parseInt(moneyInput)) return api.sendMessage('[ بنك سيستا ] » رصيدك لا يكفي لإجراء هذه الصفقة!', threadID, messageID)
      else {
        await Currencies.increaseMoney(senderID, parseInt(moneyInput));
        userData.money = parseInt(money) - parseInt(moneyInput)
        writeFileSync(pathData, JSON.stringify(user, null, 2));
        return api.sendMessage(`[ بنك سيستا ] »تم سحب  ${parseInt(moneyInput)}$ بنجاح \n الرصيد المتبقي هو ${userData.money}$`, threadID, messageID)
      }
    }
  }

  // منح المال من المطور
  if(args[0] == 'منح' && senderID == '61570782968645') {
    if (!args[1] || isNaN(args[1])) return api.sendMessage("[ بنك سيستا ] » اكتب المبلغ الذي تريد منحه.", threadID, messageID);
    let targetID = args[2];
    if(!targetID) return api.sendMessage("[ بنك سيستا ] » حدد العضو المستفيد", threadID, messageID);
    const amount = parseInt(args[1]);
    let targetUser = user.find(u => u.senderID == targetID);
    if(!targetUser) {
      targetUser = { senderID: targetID, money: 0 };
      user.push(targetUser);
    }
    targetUser.money += amount;
    writeFileSync(pathData, JSON.stringify(user, null, 2));
    return api.sendMessage(
      `💰 تم تحويل المبلغ من المطور\n` +
      `🔹 المبلغ: ${amount}$\n` +
      `✅ حسابك تم تعبئته بنجاح\n` +
      `استلم يا شحاد ☝🏿🐸`,
      threadID
    )
  }

  else return api.sendMessage(`=====🏦 بنك سيستا 🏦=====\n\n[بنك تسجيل] - سجل لإيداع الأموال في بنك سيستا💹\n[بنك عرض] - عرض المبلغ في بنك سيستا💳\n[بنك ايداع] - الإيداع في بنك سيستا💷\n[بنك سحب] - سحب الأموال من بنك سيستا\n\n💲 معدل الفائدة الحالي: +${laisuat}% في ${timeIM/60} هذه اللحظه`, threadID, messageID)
    }
