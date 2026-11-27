const fs = require("fs");
const path = require("path");
const axios = require("axios");

const protectDir = path.join(process.cwd(), "modules", "commands", "cache", "protect");
const defaultSettings = {
  active: false,
  protectName: false,
  protectImage: false,
  protectNick: false,
  name: "",
  nicknames: {},
  imageSrc: ""
};

function getGroupKey(threadID) {
  const key = String(threadID || "").trim();
  if (!key || !/^[\w-]+$/.test(key)) {
    throw new Error("Invalid group ID for protection settings.");
  }
  return key;
}

function ensureProtectDir() {
  fs.mkdirSync(protectDir, { recursive: true });
}

function getSettingsPath(threadID) {
  return path.join(protectDir, `${getGroupKey(threadID)}.json`);
}

function getImagePath(threadID) {
  return path.join(protectDir, `${getGroupKey(threadID)}.jpg`);
}

function getProtectData(threadID) {
  const settingsPath = getSettingsPath(threadID);
  if (!fs.existsSync(settingsPath)) {
    return { ...defaultSettings, nicknames: {} };
  }

  const saved = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    throw new Error("Protection settings must be a JSON object.");
  }

  return {
    ...defaultSettings,
    ...saved,
    nicknames: {
      ...defaultSettings.nicknames,
      ...(saved.nicknames && typeof saved.nicknames === "object" ? saved.nicknames : {})
    }
  };
}

function saveProtectData(threadID, data) {
  ensureProtectDir();
  const settingsPath = getSettingsPath(threadID);
  const temporaryPath = `${settingsPath}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(temporaryPath, settingsPath);
}

async function saveGroupImage(threadID, imageSrc) {
  if (!imageSrc) throw new Error("No group image URL is available.");

  const url = new URL(imageSrc);
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("The group image URL must use HTTP or HTTPS.");
  }

  ensureProtectDir();
  const response = await axios.get(url.href, {
    responseType: "arraybuffer",
    timeout: 15000,
    maxContentLength: 10 * 1024 * 1024,
    maxBodyLength: 10 * 1024 * 1024
  });
  const image = Buffer.from(response.data);
  if (!image.length || image.length > 10 * 1024 * 1024) {
    throw new Error("The group image is empty or too large to back up.");
  }

  const imagePath = getImagePath(threadID);
  const temporaryPath = `${imagePath}.tmp`;
  fs.writeFileSync(temporaryPath, image);
  fs.renameSync(temporaryPath, imagePath);
  return imagePath;
}

module.exports = {
  getProtectData,
  saveProtectData,
  getImagePath,
  saveGroupImage
};
