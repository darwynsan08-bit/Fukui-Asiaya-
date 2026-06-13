const os = require("os");
const moment = require("moment-timezone");
const child_process = require("child_process");

module.exports.config = {
  name: "ابتايم",
  version: "1.6.1",
  hasPermssion: 0,
  credits: "وائل / Nova Bot",
  description: "عرض معلومات السيرفر بفخامة",
  commandCategory: "النظام",
  usages: "ابتايم",
  cooldowns: 5,
};

module.exports.run = async function ({ api, event }) {
  try {
    const botName = "ᎪᏆᎾ ᏴᎾᎢ";

    let uptime  = process.uptime();
    let days    = Math.floor(uptime / (24 * 60 * 60));
    let hours   = Math.floor((uptime % (24 * 60 * 60)) / (60 * 60));
    let minutes = Math.floor((uptime % (60 * 60)) / 60);
    let seconds = Math.floor(uptime % 60);

    const totalMem = (os.totalmem() / 1024 / 1024).toFixed(0);
    const freeMem  = (os.freemem()  / 1024 / 1024).toFixed(0);
    const usedMem  = (totalMem - freeMem).toFixed(0);
    const memUsage = ((usedMem / totalMem) * 100).toFixed(1);

    const cpuCores = os.cpus().length;
    const cpuUsage = ((os.loadavg()[0] / cpuCores) * 100).toFixed(1);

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
`ま ${botName} ま
❛ ━━━━━･ ❪✾❫ ･━━━━━━ ❜
⦿ ⟬ وقت التشغيل ⟭ ⦿
⌛ 「${days}ي • ${hours}س • ${minutes}د • ${seconds}ث」
❛ ━━━━━･ ❪✾❫ ･━━━━━━ ❜
⦿ ⟬ إحصائيات النظام ⟭ ⦿
الذاكرة: ${memUsage}% | ${usedMem}/${totalMem} MB
التخزين: ${diskUsage}% | ${diskUsed}/${diskTotal}
المعالج: ${cpuUsage}% | ${cpuCores} Cores
النظام: ${os.platform()} ${os.arch()}
❛ ━━━━━･ ❪✾❫ ･━━━━━━ ❜
⦿ ⟬ إحصائيات البوت ⟭ ⦿
البينغ: ${ping} ms
الرام: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB
التوقيت: ${currentTime}
المستخدمين: ${users}
المجموعات: ${threads}
الأوامر: ${totalCommands}
الحالة: Online 🟢
❛ ━━━━━･ ❪✾❫ ･━━━━━━ ❜`;

    api.sendMessage(message, event.threadID, event.messageID);

  } catch (error) {
    return api.sendMessage(`⚠️ خطأ: ${error.message}`, event.threadID, event.messageID);
  }
};
