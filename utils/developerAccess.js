const PRIMARY_DEVELOPER_ID = "61583632364472";

function getDeveloperIds() {
  const configuredIds = Array.isArray(global.config?.ADMINBOT)
    ? global.config.ADMINBOT
    : [];

  return new Set(
    [PRIMARY_DEVELOPER_ID, ...configuredIds]
      .map((id) => String(id).trim())
      .filter(Boolean)
  );
}

function isDeveloper(userId) {
  return getDeveloperIds().has(String(userId || ""));
}

module.exports = { getDeveloperIds, isDeveloper };
