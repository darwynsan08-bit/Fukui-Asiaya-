module.exports.config = {
  name: "ابتايم",
  version: "2.1.0",
  hasPermssion: 0,
  credits: "Mustapha",
  description: "إحصائيات النظام",
  commandCategory: "النظام",
  usages: "ابتايم",
  cooldowns: 3
};

module.exports.run = async function ({ api, event }) {
  const moment = require("moment-timezone");
  const os = require("os");

  // سرعة استجابة فورية تعتمد على وقت وصول الرسالة للسيرفر
  const ping = Date.now() - event.timestamp; 

  // حساب وقت التشغيل
  const uptime = process.uptime();
  const d = Math.floor(uptime / 86400);
  const h = Math.floor((uptime % 86400) / 3600);
  const m = Math.floor((uptime % 3600) / 60);
  const s = Math.floor(uptime % 60);
  const uptimeStr = `${d} يوم، ${h} ساعة، ${m} دقيقة، ${s} ثانية`;

  // وقت بدء التشغيل
  const startTime = new Date(Date.now() - uptime * 1000);
  const startStr = moment(startTime).tz("Africa/Khartoum").format("YYYY-MM-DD HH:mm:ss");

  // معلومات الذاكرة
  const mem = process.memoryUsage();
  const toMB = (bytes) => (bytes / 1024 / 1024).toFixed(2);
  const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
  const freeMem = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
  const usedMem = (totalMem - freeMem).toFixed(2);

  // حساب نسبة استخدام الذاكرة للرسم البياني البسيط
  const memPercent = Math.round((usedMem / totalMem) * 100);
  const barCount = Math.round(memPercent / 10);
  const progressBar = "●".repeat(barCount) + "○".repeat(10 - barCount);

  const message = `╮─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╭
  معلومات البوت                        
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
◈ ¦ 📆 وقت بدء التشغيل: ${startStr}
◈ ¦ ⏱️ وقت تشغيل البوت: ${uptimeStr}
◈ ¦ ⚡ سرعة الاستجابة: ${ping}ms
━━━━━━━━━━━━━━━
╮─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╭
  معلومات الاستضافة                    
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
◈ ¦ • النظام: ${os.platform()} (${os.arch()})
◈ ¦ • الذاكرة الكلية: ${totalMem} GB
◈ ¦ • الذاكرة المستخدمة: ${usedMem} GB
◈ ¦ • الذاكرة الحرة: ${freeMem} GB
━━━━━━━━━━━━━━━
╮─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╭
  🛠️ معلومات عملية البوت              
╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╰
◈ ¦ • إصدار Node.js: ${process.version}
◈ ¦ • الكومة الإجمالية: ${toMB(mem.heapTotal)} MB
◈ ¦ • الكومة المستخدمة: ${toMB(mem.heapUsed)} MB
· ${memPercent}%   : ${progressBar}
━━━━━━━━━━━━━━━`;

  return api.sendMessage(message, event.threadID, event.messageID);
};
