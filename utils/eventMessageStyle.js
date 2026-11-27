const TOP_BORDER = "╮─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─╭";
const TITLE = "معلومات البوت";
const SEPARATOR = "╯─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─◦─";

const OLD_BORDER_LINE = /^[╭╮╰╯─◦━╔╗╚╝═✦\s]+$/u;
const OLD_BRAND_LINE = /^\s*✦\s*[^✦]*\s*✦\s*$/u;

function cleanOldDecoration(text) {
  return String(text || "")
    .split(/\r?\n/)
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed === TITLE) return false;
      return !OLD_BORDER_LINE.test(trimmed) && !OLD_BRAND_LINE.test(line);
    })
    .join("\n")
    .trim();
}

function frameMessage(text) {
  const body = cleanOldDecoration(text);
  const header = `${TOP_BORDER}\n  ${TITLE}\n${SEPARATOR}`;
  return body ? `${header}\n\n${body}\n${SEPARATOR}` : `${header}\n${SEPARATOR}`;
}

function styleMessage(message) {
  if (typeof message === "string") return frameMessage(message);
  if (!message || typeof message !== "object" || Buffer.isBuffer(message)) return message;

  if (typeof message.body === "string") {
    return { ...message, body: frameMessage(message.body) };
  }

  if ("attachment" in message || "mentions" in message) {
    return { ...message, body: frameMessage("") };
  }

  return message;
}

function createStyledEventApi(api) {
  if (!api || typeof api !== "object") return api;

  return new Proxy(api, {
    get(target, property) {
      const value = Reflect.get(target, property, target);
      if (property === "sendMessage" && typeof value === "function") {
        return (message, ...args) => value.call(target, styleMessage(message), ...args);
      }
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

module.exports = { frameMessage, createStyledEventApi };
