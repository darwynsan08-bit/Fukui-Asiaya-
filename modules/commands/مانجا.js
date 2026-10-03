const axios = require("axios");
const path = require("path");
const stringSimilarity = require("string-similarity");

// لو fs-extra ما منصّبة نستخدم fs العادي بنفس الدوال
let fs;
try {
  fs = require("fs-extra");
} catch {
  const nfs = require("fs");
  fs = {
    ensureDir: async (d) => nfs.mkdirSync(d, { recursive: true }),
    readJson: async (f) => JSON.parse(nfs.readFileSync(f, "utf8")),
    writeJson: async (f, o) => nfs.writeFileSync(f, JSON.stringify(o)),
    writeFile: async (f, d) => nfs.writeFileSync(f, d),
    remove: async (f) => nfs.rmSync(f, { force: true }),
    createReadStream: nfs.createReadStream,
  };
}

module.exports.config = {
  name: "مانجا",
  version: "1.0.1",
  hasPermssion: 0,
  credits: "ليفاي / Nova Bot",
  description: "قراءة المانجا فصل كامل مع التالي والسابق والحفظ",
  commandCategory: "ترفيه",
  usages: "مانجا | مانجا <اسم> | مانجا مكتبتي | مانجا كمل",
  cooldowns: 5,
  dependencies: { axios: "", "fs-extra": "" },
};

// ─────────── إعدادات ───────────
const API      = "https://api.mangadex.org";
const CACHE    = path.join(__dirname, "cache", "manga");
const DB_FILE  = path.join(__dirname, "cache", "manga_saved.json");
const BOT      = "ᎪᏆᎾ ᏴᎾᎢ";
const LINE     = "❛ ━━━━━･ ❪✾❫ ･━━━━━━ ❜";
const RATINGS  = ["safe", "suggestive"];   // محتوى مناسب للقروبات
const LANGS    = ["ar", "en"];
const BATCH    = 10;                       // عدد الصور في الرسالة الواحدة
const MAX_REPLY_STATES = 50;               // حد الردود المحفوظة في الذاكرة
const FUZZY_MATCH_THRESHOLD = 0.52;
const translationCache = new Map();

const STATUS = {
  ongoing: "مستمرة", completed: "مكتملة", hiatus: "متوقفة", cancelled: "ملغية",
};

const http = axios.create({
  baseURL: API,
  timeout: 15000,
  headers: { "User-Agent": "NovaBot-Manga/1.0" },
});

// ─────────── أدوات مساعدة ───────────
const qs = (obj) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) v.forEach((x) => p.append(`${k}[]`, x));
    else p.append(k, v);
  }
  return p.toString();
};

const titleOf = (m) => {
  const t = m.attributes.title || {};
  return t.en || t["ja-ro"] || Object.values(t)[0] || "بدون اسم";
};

const send = (api, body, threadID) =>
  new Promise((resolve) => {
    try {
      api.sendMessage(body, threadID, (err, info) => {
        if (err) console.error("[مانجا] sendMessage error:", err.message || err);
        resolve(err ? null : info);
      });
    } catch (e) {
      console.error("[مانجا] sendMessage threw:", e.message);
      resolve(null);
    }
  });

const busy = new Set();

async function loadDB() {
  try { return await fs.readJson(DB_FILE); } catch { return {}; }
}
async function saveDB(db) {
  await fs.ensureDir(path.dirname(DB_FILE));
  await fs.writeJson(DB_FILE, db);
}

function pushReply(entry) {
  if (!global.client.handleReply) global.client.handleReply = [];
  const list = global.client.handleReply;
  // نشيل الردود القديمة لنفس الشخص في نفس القروب
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (h.name === entry.name && h.author === entry.author && h.threadID === entry.threadID) list.splice(i, 1);
  }
  list.push(entry);
  const mine = list.filter((h) => h.name === entry.name);
  if (mine.length > MAX_REPLY_STATES) list.splice(list.indexOf(mine[0]), 1);
}

// ─────────── MangaDex ───────────
async function getChapters(mangaId) {
  const byLang = { ar: new Map(), en: new Map() };
  let offset = 0, total = 1;

  while (offset < total && offset < 5000) {
    const { data } = await http.get(
      `/manga/${mangaId}/feed?` +
        qs({
          translatedLanguage: LANGS,
          contentRating: RATINGS,
          includeExternalUrl: 0,
          limit: 500,
          offset,
          "order[chapter]": "asc",
        })
    );
    total = data.total;
    offset += 500;
    for (const c of data.data) {
      const a = c.attributes;
      if (!a.pages || !byLang[a.translatedLanguage]) continue;
      const num = a.chapter ?? "0";
      if (!byLang[a.translatedLanguage].has(num))
        byLang[a.translatedLanguage].set(num, { id: c.id, num, lang: a.translatedLanguage, pages: a.pages });
    }
  }

  // نختار لغة واحدة للمانجا كلها (العربي أولوية عند التساوي)
  const lang = byLang.ar.size >= byLang.en.size ? "ar" : "en";
  return [...byLang[lang].values()].sort((a, b) => (parseFloat(a.num) || 0) - (parseFloat(b.num) || 0));
}

async function getPageUrls(chapterId) {
  const { data } = await http.get(`/at-home/server/${chapterId}`);
  const { baseUrl, chapter } = data;
  return chapter.dataSaver.map((f) => `${baseUrl}/data-saver/${chapter.hash}/${f}`);
}

async function downloadAll(urls) {
  await fs.ensureDir(CACHE);
  const files = new Array(urls.length).fill(null);
  const stamp = `${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  let next = 0;

  const worker = async () => {
    while (next < urls.length) {
      const n = next++;
      const ext = path.extname(urls[n]) || ".jpg";
      const file = path.join(CACHE, `${stamp}_${n}${ext}`);
      try {
        const r = await axios.get(urls[n], { responseType: "arraybuffer", timeout: 30000 });
        await fs.writeFile(file, r.data);
        files[n] = file;
      } catch { files[n] = null; }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  return files.filter(Boolean);
}

async function fetchRandomManga() {
  for (let i = 0; i < 6; i++) {
    const langs = i < 3 ? ["ar"] : ["en"]; // نجرب العربي الأول
    const { data } = await http.get(
      "/manga/random?" +
        qs({ contentRating: RATINGS, hasAvailableChapters: "true", availableTranslatedLanguage: langs })
    );
    if (data && data.data) return data.data.id;
  }
  return null;
}

async function translateText(text, sourceLanguage, targetLanguage) {
  const cacheKey = `${sourceLanguage}:${targetLanguage}:${text}`;
  if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);

  const { data } = await axios.get("https://translate.googleapis.com/translate_a/single", {
    params: {
      client: "gtx",
      sl: sourceLanguage,
      tl: targetLanguage,
      dt: "t",
      q: text,
    },
    timeout: 10000,
  });
  const translated = data?.[0]?.map((part) => part[0]).join("").trim();
  if (!translated) throw new Error("خدمة الترجمة لم تُرجع نصًا");

  if (translationCache.size >= 200) {
    translationCache.delete(translationCache.keys().next().value);
  }
  translationCache.set(cacheKey, translated);
  return translated;
}

function normalizeArabicQuery(text) {
  return text
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTitleText(text) {
  return normalizeArabicQuery(String(text || ""))
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function mangaTitleVariants(manga) {
  return [
    ...Object.values(manga.attributes.title || {}),
    ...(manga.attributes.altTitles || []).flatMap((titles) => Object.values(titles)),
  ].filter(Boolean);
}

function mangaMatchScore(query, manga) {
  const normalizedQuery = normalizeTitleText(query);
  const queryWords = normalizedQuery.split(/\s+/).filter(Boolean);
  if (!normalizedQuery || !queryWords.length) return 0;

  let bestScore = 0;
  for (const title of mangaTitleVariants(manga)) {
    const normalizedTitle = normalizeTitleText(title);
    if (!normalizedTitle) continue;

    const titleWords = normalizedTitle.split(/\s+/).filter(Boolean);
    const wholeTitleScore = stringSimilarity.compareTwoStrings(normalizedQuery, normalizedTitle);
    const wordMatches = queryWords.map((word) =>
      Math.max(
          0,
          ...titleWords.map((titleWord) =>
            stringSimilarity.compareTwoStrings(word, titleWord)
          )
        )
    );
    const wordScore = wordMatches.reduce((sum, score) => sum + score, 0) / queryWords.length;
    const wordCoverage =
      wordMatches.filter((score) => score >= 0.3).length / queryWords.length;
    const baseScore = wholeTitleScore * 0.65 + wordScore * 0.35;
    const score = baseScore * (0.5 + wordCoverage * 0.5);

    bestScore = Math.max(bestScore, score);
  }
  return bestScore;
}

async function searchManga(query) {
  const searchByTitle = async (title, limit = 5) => {
    const { data } = await http.get(
      "/manga?" +
        qs({
          title,
          limit,
          contentRating: RATINGS,
          availableTranslatedLanguage: LANGS,
          "order[relevance]": "desc",
        })
    );
    return data.data || [];
  };

  const variants = [...new Set([query, normalizeArabicQuery(query)].filter(Boolean))];
  let translatedQuery = null;
  let translationFailed = false;

  if (/[\u0600-\u06FF]/.test(query)) {
    try {
      translatedQuery = await translateText(query, "ar", "en");
      if (translatedQuery && translatedQuery.toLowerCase() !== query.toLowerCase()) {
        variants.push(translatedQuery);
      }
    } catch (error) {
      translationFailed = true;
      console.error("[مانجا] تعذرت ترجمة عبارة البحث:", error.message);
    }
  }

  const matches = new Map();
  for (const variant of [...new Set(variants)]) {
    for (const manga of await searchByTitle(variant)) {
      const score = Math.max(...variants.map((item) => mangaMatchScore(item, manga)));
      const previous = matches.get(manga.id);
      if (!previous || score > previous.score) matches.set(manga.id, { manga, score });
    }
  }

  let ranked = [...matches.values()]
    .filter((item) => item.score >= FUZZY_MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score);
  let usedApproximateSearch = false;
  if (!ranked.length) {
    const tokenSources = translatedQuery ? [translatedQuery, ...variants] : variants;
    const tokens = [...new Set(
      tokenSources.flatMap((variant) => normalizeTitleText(variant).split(/\s+/))
        .filter((token) => token.length >= 3)
    )].slice(0, 5);
    const fuzzyMatches = new Map();

    for (const token of tokens) {
      for (const manga of await searchByTitle(token, 50)) {
        const score = Math.max(...variants.map((item) => mangaMatchScore(item, manga)));
        if (score < FUZZY_MATCH_THRESHOLD) continue;
        const previous = fuzzyMatches.get(manga.id);
        if (!previous || score > previous.score) fuzzyMatches.set(manga.id, { manga, score });
      }
    }

    if (fuzzyMatches.size) {
      ranked = [...fuzzyMatches.values()].sort((a, b) => b.score - a.score);
      usedApproximateSearch = true;
    } else {
      ranked = [];
    }
  }

  return {
    results: ranked.slice(0, 8).map((item) => item.manga),
    translatedQuery,
    translationFailed,
    usedApproximateSearch,
  };
}

// ─────────── فتح مانجا وإرسال فصل ───────────
async function openManga(api, event, mangaId, startNum) {
  const { threadID, messageID, senderID } = event;

  const [{ data: md }, chapters] = await Promise.all([
    http.get(`/manga/${mangaId}`),
    getChapters(mangaId),
  ]);

  if (!chapters.length)
    return send(api, "⚠️ المانجا دي ما فيها فصول متاحة حالياً، جرب غيرها.", threadID, messageID);

  const m = md.data;
  const a = m.attributes;
  const desc = (a.description?.ar || a.description?.en || "ما في وصف").replace(/\s+/g, " ").slice(0, 300);
  const tags = (a.tags || []).slice(0, 5).map((t) => t.attributes.name.en).join(" • ");

  let index = 0;
  if (startNum !== undefined) {
    const f = chapters.findIndex((c) => c.num === String(startNum));
    if (f !== -1) index = f;
  }

  const state = {
    mangaId,
    title: titleOf(m),
    chapters,
    index,
    info:
      `📖 ${titleOf(m)}\n` +
      `📅 السنة: ${a.year || "؟"} | الحالة: ${STATUS[a.status] || a.status || "؟"}\n` +
      `🏷️ ${tags || "بدون تصنيف"}\n` +
      `📚 الفصول المتاحة: ${chapters.length}\n\n` +
      `📝 ${desc}${desc.length >= 300 ? "..." : ""}`,
  };

  return sendChapter(api, event, state);
}

async function sendChapter(api, event, st) {
  const { threadID, messageID, senderID } = event;
  const key = `${threadID}_${senderID}`;
  if (busy.has(key)) return;
  busy.add(key);

  const ch = st.chapters[st.index];
  const wait = await send(api, `⏳ جاري تحميل الفصل ${ch.num} من «${st.title}»...`, threadID, messageID);
  let files = [];

  try {
    const urls = await getPageUrls(ch.id);
    files = await downloadAll(urls);
    if (!files.length) throw new Error("ما قدرت اجيب صفحات الفصل، جرب تاني.");

    for (let i = 0; i < files.length; i += BATCH) {
      await send(
        api,
        {
          body: i === 0 ? `📖 ${st.title}\n📄 الفصل ${ch.num}` : "",
          attachment: files.slice(i, i + BATCH).map((f) => fs.createReadStream(f)),
        },
        threadID
      );
    }

    const msg =
`ま ${BOT} ま
${LINE}
📖 ${st.title}
📄 الفصل ${ch.num}  (${st.index + 1}/${st.chapters.length})
🌐 ${ch.lang === "ar" ? "عربي" : "English"} • ${files.length} صفحة
${LINE}
↩️ رد على الرسالة دي بـ:
⏭ التالي   |   ⏮ السابق
💾 حفظ   |   🔢 فصل 12
ℹ️ معلومات   |   🎲 عشوائي
${LINE}
المطور: ليفاي`;

    const info = await send(api, msg, threadID);
    if (info)
      pushReply({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: senderID,
        threadID,
        type: "chapter",
        state: st,
      });
  } catch (e) {
    await send(api, `⚠️ خطأ: ${e.message}`, threadID, messageID);
  } finally {
    files.forEach((f) => fs.remove(f).catch(() => {}));
    if (wait) api.unsendMessage(wait.messageID);
    busy.delete(key);
  }
}

// ─────────── الأمر الرئيسي ───────────
module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const a = [...args];
  if (a[0] === module.exports.config.name) a.shift(); // بعض الأنظمة بتدخل اسم الأمر ضمن args
  const q = a.join(" ").trim();
  console.log("[مانجا] run called, q =", q || "(random)");

  try {
    // رد فوري عشان تتأكد إن الأمر شغال
    api.sendMessage("⏳ جاري البحث عن المانجا...", threadID, messageID);

    // مانجا  ← عشوائي
    if (!q) {
      const id = await fetchRandomManga();
      if (!id) return api.sendMessage("⚠️ ما لقيت مانجا عشوائية، جرب تاني.", threadID, messageID);
      return openManga(api, event, id);
    }

    // مانجا مكتبتي
    if (["مكتبتي", "محفوظاتي", "المحفوظات"].includes(q)) return showLibrary(api, event);

    // مانجا كمل  ← آخر مانجا محفوظة
    if (q === "كمل") {
      const db = await loadDB();
      const list = Object.entries(db[senderID] || {}).sort((a, b) => b[1].at - a[1].at);
      if (!list.length) return api.sendMessage("📭 ما عندك حاجة محفوظة لسه.", threadID, messageID);
      const [id, s] = list[0];
      return openManga(api, event, id, s.num);
    }

    // مانجا <اسم>
    const {
      results: mangaResults,
      translatedQuery,
      translationFailed,
      usedApproximateSearch,
    } = await searchManga(q);
    if (!mangaResults.length) {
      const translationNote = translationFailed
        ? "\n⚠️ تعذرت الترجمة الآلية للاسم؛ جرّب كتابته بالإنجليزية أو اليابانية."
        : translatedQuery
        ? `\n🌐 بحثت أيضًا بالاسم المترجم: «${translatedQuery}».`
        : "\n💡 جرّب الاسم بالإنجليزية أو اليابانية، أو اكتب جزءًا أقصر من الاسم.";
      return api.sendMessage(
        `🔍 ما لقيت مانجا مناسبة باسم «${q}».${translationNote}\nقد لا تكون موجودة في MangaDex، أو لا تتوفر لها فصول بالعربية/الإنجليزية ضمن التصنيفات المسموحة.`,
        threadID,
        messageID
      );
    }

    const results = mangaResults.map((m) => ({ id: m.id, title: titleOf(m) }));
    const list = results.map((r, i) => `${i + 1}. ${r.title}`).join("\n");
    const translatedNote = translatedQuery
      ? `\n🌐 تمت تجربة الاسم بالإنجليزية: «${translatedQuery}».`
      : "";
    const info = await send(
      api,
      `ま ${BOT} ま\n${LINE}\n🔍 ${usedApproximateSearch ? "أقرب نتائج" : "نتائج"} «${q}»:${translatedNote}\n\n${list}\n${LINE}\n↩️ رد برقم المانجا الأنت عايزها\nالمطور: ليفاي`,
      threadID,
      messageID
    );
    if (info)
      pushReply({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: senderID,
        threadID,
        type: "pick",
        results,
      });
  } catch (e) {
    return api.sendMessage(`⚠️ خطأ: ${e.message}`, threadID, messageID);
  }
};

// ─────────── المكتبة ───────────
async function showLibrary(api, event) {
  const { threadID, messageID, senderID } = event;
  const db = await loadDB();
  const items = Object.entries(db[senderID] || {})
    .map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => b.at - a.at)
    .slice(0, 10);

  if (!items.length) return api.sendMessage("📭 مكتبتك فاضية، اقرأ مانجا واكتب «حفظ».", threadID, messageID);

  const list = items.map((s, i) => `${i + 1}. ${s.title} — فصل ${s.num}`).join("\n");
  const info = await send(
    api,
    `ま ${BOT} ま\n${LINE}\n💾 مكتبتك:\n\n${list}\n${LINE}\n↩️ رد برقم المانجا عشان تكمل من الفصل المحفوظ\nالمطور: ليفاي`,
    threadID,
    messageID
  );
  if (info)
    pushReply({
      name: module.exports.config.name,
      messageID: info.messageID,
      author: senderID,
      threadID,
      type: "library",
      items,
    });
}

// ─────────── الردود (التالي / السابق / حفظ ...) ───────────
module.exports.handleReply = async function ({ api, event, handleReply }) {
  const { threadID, messageID, senderID } = event;
  if (senderID !== handleReply.author) return;

  const text = (event.body || "").trim().toLowerCase();

  try {
    // اختيار من نتائج البحث
    if (handleReply.type === "pick") {
      const n = parseInt(text);
      const r = handleReply.results[n - 1];
      if (!r) return api.sendMessage("⚠️ اكتب رقم صحيح من القائمة.", threadID, messageID);
      return openManga(api, event, r.id);
    }

    // اختيار من المكتبة
    if (handleReply.type === "library") {
      const n = parseInt(text);
      const s = handleReply.items[n - 1];
      if (!s) return api.sendMessage("⚠️ اكتب رقم صحيح من القائمة.", threadID, messageID);
      return openManga(api, event, s.id, s.num);
    }

    // التحكم في الفصل
    const st = handleReply.state;

    if (["التالي", "التالى", "next", "ت"].includes(text)) {
      if (st.index >= st.chapters.length - 1)
        return api.sendMessage("🏁 ده آخر فصل متاح.", threadID, messageID);
      return sendChapter(api, event, { ...st, index: st.index + 1 });
    }

    if (["السابق", "prev", "previous", "س"].includes(text)) {
      if (st.index <= 0) return api.sendMessage("⚠️ ده أول فصل.", threadID, messageID);
      return sendChapter(api, event, { ...st, index: st.index - 1 });
    }

    const jump = text.match(/^(?:فصل|ف)\s*(\d+(?:\.\d+)?)$/);
    if (jump) {
      const i = st.chapters.findIndex((c) => c.num === jump[1]);
      if (i === -1)
        return api.sendMessage(
          `⚠️ الفصل ${jump[1]} غير متاح. المتاح من ${st.chapters[0].num} إلى ${st.chapters[st.chapters.length - 1].num}`,
          threadID,
          messageID
        );
      return sendChapter(api, event, { ...st, index: i });
    }

    if (["حفظ", "save"].includes(text)) {
      const ch = st.chapters[st.index];
      const db = await loadDB();
      db[senderID] = db[senderID] || {};
      db[senderID][st.mangaId] = { title: st.title, num: ch.num, at: Date.now() };
      await saveDB(db);
      return api.sendMessage(
        `💾 تم حفظ «${st.title}» عند الفصل ${ch.num}\nتكمل بعدين بـ: مانجا كمل`,
        threadID,
        messageID
      );
    }

    if (["معلومات", "info"].includes(text)) return api.sendMessage(st.info, threadID, messageID);

    if (["عشوائي", "random"].includes(text)) {
      const id = await fetchRandomManga();
      if (!id) return api.sendMessage("⚠️ ما لقيت مانجا عشوائية، جرب تاني.", threadID, messageID);
      return openManga(api, event, id);
    }
    // أي كلام تاني نتجاهله عشان ما نزعج القروب
  } catch (e) {
    return api.sendMessage(`⚠️ خطأ: ${e.message}`, threadID, messageID);
  }
};
