const restrictionCache = new Map();

async function getThreadRestriction(Threads, threadID) {
  const key = String(threadID || "");
  if (!key) return null;
  if (restrictionCache.has(key)) return restrictionCache.get(key);

  const thread = await Threads.getData(key);
  const restriction = thread?.data?.restricted;
  const normalized = restriction && typeof restriction === "object"
    ? restriction
    : null;

  restrictionCache.set(key, normalized);
  return normalized;
}

async function isThreadRestricted(Threads, threadID) {
  try {
    const restriction = await getThreadRestriction(Threads, threadID);
    return Boolean(restriction?.active);
  } catch (error) {
    console.error("Failed to read the thread restriction state:", error);
    return true;
  }
}

async function setThreadRestriction(Threads, threadID, restriction) {
  const key = String(threadID || "");
  if (!key) throw new Error("A thread ID is required to update restriction state.");

  const thread = await Threads.getData(key);
  const currentData = thread?.data && typeof thread.data === "object" && !Array.isArray(thread.data)
    ? thread.data
    : {};

  await Threads.setData(key, {
    data: {
      ...currentData,
      restricted: restriction
    }
  });

  restrictionCache.set(key, restriction);
  return restriction;
}

module.exports = {
  getThreadRestriction,
  isThreadRestricted,
  setThreadRestriction
};
