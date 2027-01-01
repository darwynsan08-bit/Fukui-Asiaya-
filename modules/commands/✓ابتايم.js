const os = require("os");
const moment = require("moment-timezone");
const child_process = require("child_process");
const { frameMessage } = require("../../utils/eventMessageStyle");

function makeBar(value, maximum, size) {
    const boundedValue = Math.max(0, Math.min(value, maximum));
    const filled = Math.round((boundedValue / maximum) * size);
    return "▰".repeat(filled) + "▱".repeat(size - filled);
}

function makeDotBar(percent) {
    const filled = Math.round((Math.max(0, Math.min(percent, 100)) / 100) * 10);
    return "●".repeat(filled) + "○".repeat(10 - filled);
}

module.exports.config = {
  name: "ابتايم",
  version: "1.6.1",
  hasPermssion: 0,
  credits: "Fukui-Asiayaۦ٭ۦ٭",
  description: "عرض معلومات السيرفر بفخامة",
  commandCategory: "النظام",
  usages: "ابتايم",
  cooldowns: 5,
};

module.exports.run = async function ({ api, event }) {
  try {
    const botName = "ᎪᏆᎾ ᏴᎾᎢ";

    const uptime  = process.uptime();
    let days    = Math.floor(uptime / (24 * 60 * 60));
    let hours   = Math.floor((uptime % (24 * 60 * 60)) / (60 * 60));
    let minutes = Math.floor((uptime % (60 * 60)) / 60);
    let seconds = Math.floor(uptime % 60);

    const totalMemBytes = os.totalmem();
    const freeMemBytes = os.freemem();
    const usedMemBytes = Math.max(0, totalMemBytes - freeMemBytes);
    const totalMem = (totalMemBytes / 1024 / 1024).toFixed(0);
    const freeMem = (freeMemBytes / 1024 / 1024).toFixed(0);
    const usedMem = (usedMemBytes / 1024 / 1024).toFixed(0);
    const memUsage = totalMemBytes
      ? Math.round((usedMemBytes / totalMemBytes) * 100)
      : 0;

    const cpuCores = Math.max(1, os.cpus().length);
    const cpuTime = process.cpuUsage();
    const cpuUsage = Math.max(
      0,
      Math.min(
        100,
        Math.round(
          ((cpuTime.user + cpuTime.system) / (Math.max(uptime, 1) * 1_000_000) / cpuCores) * 100
        )
      )
    );

    let diskTotal = "N/A", diskUsed = "N/A", diskUsage = "N/A";
    try {
      const disk = child_process.execSync("df -h /").toString().split("\n")[1].split(/\s+/);
      diskTotal = disk[1];
      diskUsed  = disk[2];
      diskUsage = disk[4].replace("%", "");
    } catch {}

    const currentTime   = moment.tz("Africa/Khartoum").format("HH:mm:ss | YYYY/MM/DD");
    const ping          = Date.now() - (event.timestamp || Date.now());
    const totalCommands = global.client?.commands?.size || "0";
    const threads       = global.data?.allThreadID?.length || "0";
    const users         = global.data?.allUserID?.length   || "0";

    const message =
`⏱️ وقت التشغيل
المعالج · ${cpuUsage}% : ${makeDotBar(cpuUsage)}
الذاكرة · ${memUsage}% : ${makeDotBar(memUsage)}

يوم: ${days}  ${makeBar(days, 7, 7)}
ساعة: ${hours}  ${makeBar(hours, 24, 6)}
دقيقة: ${minutes}  ${makeBar(minutes, 60, 6)}
ثانية: ${seconds}  ${makeBar(seconds, 60, 6)}

التخزين: ${diskUsage}% | ${diskUsed}/${diskTotal}
المعالج: ${cpuCores} نواة
النظام: ${os.platform()} ${os.arch()}

البينغ: ${ping} ms
رام البوت: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB
التوقيت: ${currentTime}
المستخدمين: ${users}
المجموعات: ${threads}
الأوامر: ${totalCommands}
الحالة: Online 🟢`;

    api.sendMessage(frameMessage(message), event.threadID, event.messageID);

  } catch (error) {
    return api.sendMessage(`⚠️ خطأ: ${error.message}`, event.threadID, event.messageID);
  }
};
