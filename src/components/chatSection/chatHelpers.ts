export const PAGE = 30;

export const EMOJIS = ["😀", "😂", "😍", "👍", "🙏", "🔥", "🎉", "✅", "😅", "🤝", "❤️", "👀"];
export const GC = ["#3a47c9", "#0f8f8a", "#b5547a", "#c47a1d", "#6a52c9", "#3b82a8"];
export const PRI = "bg-[#3a47c9] text-white hover:bg-[#2f3bb0]";

export const typeLabel = { direct: "Private chat", group: "Group" };
export const ROLE_LABEL = { OWNER: "Owner", ADMIN: "Admin", MEMBER: "Member" };

export const initials = (n = "?") =>
  n.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

import api from "@/services/api";

const FILE_BASE_URL = (api.defaults.baseURL || "")
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/+$/, "");

export const resolveFileUrl = (url) => {
  if (!url) return null;
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${FILE_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

export const uuid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 3) | 8).toString(16);
      });

export const fmtTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";

export const dayLabel = (iso) => {
  const d = new Date(iso), t = new Date(), y = new Date();
  y.setDate(y.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== t.getFullYear() ? "numeric" : undefined,
  });
};

export const listTime = (iso) => {
  if (!iso) return "";
  const l = dayLabel(iso);
  return l === "Today" ? fmtTime(iso) : l;
};

// export const normMsg = (m) => ({
//   id: m.id,
//   clientMsgId: m.clientMsgId,
//   conversationId: m.conversationId,
//   seq: m.seq != null ? Number(m.seq) : undefined,
//   senderId: m.senderId,
//   type: m.type || "TEXT",
//   body: m.body,
//   createdAt: m.createdAt || new Date().toISOString(),
//   editedAt: m.editedAt || null,
//   status: undefined,
// });
// server message -> UI message
export const normMsg = (m) => ({
  id: m.id,
  clientMsgId: m.clientMsgId,
  conversationId: m.conversationId,
  seq: m.seq != null ? Number(m.seq) : undefined,
  senderId: m.senderId,
  type: m.type || "TEXT",
  body: m.body,
  attachments: Array.isArray(m.attachments) ? m.attachments : [], // <-- ADD THIS
  createdAt: m.createdAt || new Date().toISOString(),
  editedAt: m.editedAt || null,
  status: undefined,
});

// 2) File ke niche ye helpers add karo (backend ke allowedMimeTypes ke exact match):
export const CHAT_FILE_ACCEPT =
  "image/png,image/jpeg,image/gif,image/webp,video/mp4,video/mpeg,video/quicktime,video/x-msvideo,video/x-matroska,audio/mpeg,audio/wav,audio/aac,audio/ogg,audio/x-m4a,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.txt,.json";

export const getAttachmentKind = (mime = "") => {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("video/")) return "VIDEO";
  if (mime.startsWith("audio/")) return "AUDIO";
  if (
    mime === "application/pdf" ||
    mime.startsWith("text/") ||
    mime.includes("msword") ||
    mime.includes("ms-excel") ||
    mime.includes("ms-powerpoint") ||
    mime.includes("officedocument")
  ) {
    return "DOCUMENT";
  }
  return "FILE";
};

export const KIND_LABEL = {
  IMAGE: "Photo",
  VIDEO: "Video",
  AUDIO: "Audio",
  DOCUMENT: "Document",
  FILE: "File",
};

export const fmtBytes = (bytes = 0) => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const sortMsgs = (arr) =>
  [...arr].sort((a, b) => {
    const sa = a.seq ?? Infinity, sb = b.seq ?? Infinity;
    if (sa !== sb) return sa < sb ? -1 : 1;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

export const normUsers = (res) => {
  const arr = res?.data?.users || res?.users || res?.data?.items || res?.data?.rows || res?.data || res?.items || [];
  return (Array.isArray(arr) ? arr : [])
    .map((u) => ({
      id: u.id || u.userId,
      name: u.name || u.fullName || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || u.email || "User",
      avatar: u.profile || u.profilePicture || u.avatar || u.avatarUrl || u.profileImage || null,
      email: u.email || "",
    }))
    .filter((u) => u.id);
};