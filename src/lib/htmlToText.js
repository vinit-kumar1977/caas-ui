export const htmlToText = (html = "") => {
  if (typeof html !== "string" || !html) return "";

  const spaced = html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, " ");

  const text =
    typeof DOMParser !== "undefined"
      ? new DOMParser().parseFromString(spaced, "text/html").body.textContent || ""
      : spaced.replace(/<[^>]*>/g, "");

  return text.replace(/ /g, " ").replace(/\s+/g, " ").trim();
};