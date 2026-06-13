module.exports.config = {
  name: "بيانات",
  version: "1.0.1",
  hasPermssion: 0,
  credits: "عمر + تنسيق محمد إدريس",
  description: "عرض جميع معلومات البوت",
  commandCategory: "خدمات",
  cooldowns: 5,
  dependencies: {
    "pidusage": ""
  }
};

function byte2mb(bytes) {
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let l = 0, n = parseInt(bytes, 10) || 0;
  while (n >= 1024 && ++l) n = n / 1024;
  return `${n.toFixed(n < 10 && l > 0 ? 1 : 0)} ${units[l]}`;
}

module.exports.run = async ({ api, event }) => {

  const time = process.uptime(),
    hours = Math.floor(time / (60 * 60)),
    minutes = Math.floor((time % (60 * 60)) / 60),
    seconds = Math.floor(time % 60);

  const pidusage = await global.nodemodule["pidusage"](process.pid);

  const timeStart = Date.now();

  const msg =
`بيانات البوت

وقت التشغيل: ${hours}h : ${minutes}m : ${seconds}s

المستخدمين: ${global.data.allUserID.length}
المجموعات: ${global.data.allThreadID.length}

CPU: ${pidusage.cpu.toFixed(1)}%
RAM: ${byte2mb(pidusage.memory)}
Ping: ${Date.now() - timeStart}ms
Node.js: ${process.version}

ᎪᏆᎾ ᏴᎾᎢ`;

  return api.sendMessage(msg, event.threadID, event.messageID);

};
