// Strict email check used by every form schema.
// Rejects stacked / repeated domain endings such as:
//   abc@gmail.com.com.com   abc@gmail.com.io.edu
// while still allowing real multi-part endings: .co.in  .co.uk  .com.au  .edu.in

const TLD_WORDS = new Set([
  "com", "net", "org", "edu", "gov", "mil", "int", "info", "biz", "io", "co", "ac", "ai", "app", "dev",
  "in", "uk", "us", "au", "ca", "de", "fr", "jp", "cn", "ru", "br", "za", "nz", "sg", "ae", "it", "es", "nl",
]);
const SECOND_LEVEL = new Set(["co", "com", "org", "net", "edu", "gov", "ac", "nic", "res", "gen"]);

const LOCAL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const LABEL_RE = /^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;

export const isValidEmail = (value) => {
  if (typeof value !== "string") return false;
  const email = value.trim();
  if (!email || email.length > 254) return false;

  const at = email.lastIndexOf("@");
  if (at < 1 || at !== email.indexOf("@")) return false;

  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();
  if (local.length > 64 || !LOCAL_RE.test(local)) return false;

  const parts = domain.split(".");
  if (parts.length < 2 || !parts.every((p) => LABEL_RE.test(p))) return false;

  const tld = parts[parts.length - 1];
  if (!/^[a-z]{2,}$/.test(tld)) return false;

  // suffix = "co.in" style pair, or just the last label
  const hasPair =
    parts.length >= 3 && tld.length === 2 && SECOND_LEVEL.has(parts[parts.length - 2]);
  const remaining = parts.slice(0, parts.length - (hasPair ? 2 : 1));
  if (remaining.length === 0) return false;

  // the label right before the suffix must be a real name, not another TLD (.com.com / .com.io.edu)
  if (TLD_WORDS.has(remaining[remaining.length - 1])) return false;

  return true;
};

export const INVALID_EMAIL_MESSAGE = "Please enter a valid email address";