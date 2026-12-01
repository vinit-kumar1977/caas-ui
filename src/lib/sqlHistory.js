import { getCurrentUser } from "@/lib/getCurrentUser";
export const SQL_HISTORY_KEYS = ["optionsSql", "defaultSql", "validationSql"];
export const MAX_SQL_VERSIONS = 50; // original + latest 49

const asText = (v) => (typeof v === "string" ? v.trim() : "");

const currentUserName = () => {
  const u = getCurrentUser();
  if (!u) return null;
  const full = [u.firstName, u.lastName].filter(Boolean).join(" ");
  return u.name || full || u.email || u.username || u.id || null;
};

/**
 * Called from the field form's submit.
 * @param prevConfig  config of the field as it was before this save (null when creating)
 * @param next        { optionsSql, defaultSql, validationSql } being saved now
 * @param createdAt   when the field was created (used for fields saved before history existed)
 * @returns history object, only with keys that have at least one version
 */
export const buildSqlHistory = ({ prevConfig, next, createdAt = null }) => {
  const out = {};
  const by = currentUserName();
  const now = new Date().toISOString();

  SQL_HISTORY_KEYS.forEach((key) => {
    const saved = prevConfig?.sqlHistory?.[key];
    let versions = Array.isArray(saved) ? saved.filter((v) => v && typeof v.sql === "string") : [];

    const before = asText(prevConfig?.[key]);
    if (versions.length === 0 && before) versions = [{ sql: before, at: createdAt, by: null }];

    const last = versions.length ? versions[versions.length - 1].sql : "";
    const after = asText(next?.[key]);

    if (after !== last && (after || versions.length)) {
      versions = [...versions, { sql: after, at: now, by }];
    }
    if (versions.length > MAX_SQL_VERSIONS) {
      versions = [versions[0], ...versions.slice(-(MAX_SQL_VERSIONS - 1))];
    }
    if (versions.length) out[key] = versions;
  });

  return out;
};