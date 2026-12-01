import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageCircle, X, Maximize2, Minimize2 } from "lucide-react";

import api from "@/services/api";
import { notify } from "@/components/Notify";
import { useFetch, useCreate, usePatch, useDelete } from "@/hooks/api";
import {
  CONV_MODULE, CONV_KEY, msgModule, USERS_ENDPOINT,
  useChatSocket, useChatAction, getMyIdFromToken,
} from "@/hooks/api/useChat";

import {
  PAGE, uuid, fmtTime, listTime, normMsg, sortMsgs, normUsers,
  getAttachmentKind, KIND_LABEL,
} from "./chatHelpers";
import { Dots } from "./ChatPrimitives";
import ChatList from "./ChatList";
import ChatThread from "./ChatThread";
import ChatInfoPanel from "./ChatInfoPanel";
import NewChatModal from "./NewChatModal";
import GroupMembersModal from "./GroupMembersModal";

const MAX_FILES = 10;

const ChatSection = ({ isOpen, onClose, currentUser }) => {
  const qc = useQueryClient();

  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState([]); // [{ id, file, url, kind, fileName, mimeType, sizeBytes }]
  const [showEmoji, setShowEmoji] = useState(false);
  const [full, setFull] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [nc, setNc] = useState(null); // modal {type: direct|group|add, name, sel}
  const [vw, setVw] = useState(typeof window !== "undefined" ? window.innerWidth : 1280);
  const [thread, setThread] = useState(false);
  const [editing, setEditing] = useState(null); // {id}
  const [renaming, setRenaming] = useState(null); // string | null

  // live / local state
  const [msgs, setMsgs] = useState({}); // { convId: Message[] }
  const [hasMore, setHasMore] = useState({});
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [typing, setTyping] = useState({}); // { convId: [userId] }
  const [online, setOnline] = useState({}); // { userId: true }
  const [lastSeen, setLastSeen] = useState({}); // { userId: iso }
  const [readSeq, setReadSeq] = useState({}); // { convId: seq jo dusre ne read kiya }
  const [peers, setPeers] = useState({}); // { convId: otherUserId } (jab backend otherUserId na de)
  const [vis, setVis] = useState(0);

  // group members state
  const [membersByConv, setMembersByConv] = useState({}); // { convId: Member[] }
  const [loadingMembers, setLoadingMembers] = useState({}); // { convId: boolean }
  const [showMembersPopup, setShowMembersPopup] = useState(false);

  const membersByConvRef = useRef(membersByConv);
  membersByConvRef.current = membersByConv;

  const pendingUploadFilesRef = useRef({}); // { clientMsgId: { rawFiles: File[], blobUrls: string[] } }

  const me = currentUser?.id || getMyIdFromToken();

  // ---------- responsive ----------
  useEffect(() => {
    const r = () => setVw(window.innerWidth);
    const k = (e) => {
      if (e.key !== "Escape") return;
      if (nc) setNc(null);
      else if (showMembersPopup) setShowMembersPopup(false);
      else if (editing) { setEditing(null); setDraft(""); }
      else onClose?.();
    };
    const v = () => setVis((x) => x + 1);
    window.addEventListener("resize", r);
    window.addEventListener("keydown", k);
    document.addEventListener("visibilitychange", v);
    return () => {
      window.removeEventListener("resize", r);
      window.removeEventListener("keydown", k);
      document.removeEventListener("visibilitychange", v);
    };
  }, [nc, showMembersPopup, editing, onClose]);
  const canHalf = vw >= 1024;
  const panelW = full || !canHalf ? vw : Math.round(vw * 0.75);
  const single = panelW < 760;
  const overlayInfo = panelW < 1000;

  // ---------- refs ----------
  const activeRef = useRef(activeId);
  const meRef = useRef(me);
  const openRef = useRef(isOpen);
  const convsRef = useRef([]);
  const connectedRef = useRef(false);
  const readSent = useRef({});
  const typingTimers = useRef({});
  const myTypingTimer = useRef(null);
  const iAmTyping = useRef(false);
  const bottomRef = useRef(null);
  activeRef.current = activeId;
  meRef.current = me;
  openRef.current = isOpen;

  // ---------- API: queries (useFetch) ----------
  const convQ = useFetch(CONV_MODULE, null, {}, {
    enabled: isOpen,
    refetchOnWindowFocus: true,
    refetchInterval: () => (connectedRef.current ? false : 20000),
  });
  const usersQ = useFetch(USERS_ENDPOINT, null, { limit: 200 }, { enabled: isOpen, staleTime: 5 * 60 * 1000 });
  const msgQ = useFetch(activeId ? msgModule(activeId) : null, null, { limit: PAGE }, {
    enabled: isOpen && !!activeId,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });

  const rawChats = useMemo(() => convQ.data?.conversations ?? [], [convQ.data]);
  convsRef.current = rawChats;

  // ---------- API: mutations ----------
  const act = useChatAction();
  const groupCreate = useCreate("chats/groups", CONV_MODULE, "Group", "Group created");
  const patchApi = usePatch({ queryKey: CONV_MODULE, moduleName: "Message" });
  const delApi = useDelete(CONV_MODULE, "Message");
  const delMember = useDelete(CONV_MODULE, "Member", "Member removed");

  // ---------- users directory ----------
  const dir = useMemo(() => normUsers(usersQ.data), [usersQ.data]);
  const userMap = useMemo(() => Object.fromEntries(dir.map((u) => [u.id, u])), [dir]);
  const userOf = useCallback(
    (id) => userMap[id] || { id, name: id === me ? currentUser?.name || "You" : "Unknown user", avatar: null },
    [userMap, me, currentUser],
  );

  const resolveMemberUser = useCallback(
    (mb) => {
      const isMe = mb.userId === me;
      const fromApi = mb.user;
      const fromDir = userMap[mb.userId];
      return {
        id: mb.userId,
        name: isMe
          ? "You"
          : fromApi?.name?.trim() || fromDir?.name || fromApi?.username || "Unknown user",
        username: fromApi?.username || "",
        avatar: isMe
          ? currentUser?.avatar || fromApi?.profile || fromDir?.avatar || null
          : fromApi?.profile || fromDir?.avatar || null,
      };
    },
    [me, userMap, currentUser],
  );

  // ---------- cache + message store helpers ----------
  const patchConvList = useCallback((fn) => {
    qc.setQueryData(CONV_KEY, (old) => {
      const base = old || { success: true, conversations: [] };
      return { ...base, conversations: fn(base.conversations || []) };
    });
  }, [qc]);

  const fetchGroupMembers = useCallback(
    async (convId, force = false) => {
      if (!convId) return;
      if (!force && membersByConvRef.current[convId]) return;
      setLoadingMembers((p) => ({ ...p, [convId]: true }));
      try {
        const { data } = await api.get(`/chats/conversations/${convId}/members`);
        const list = (data?.members || data?.data?.members || []).filter((m) => !m.leftAt);
        setMembersByConv((p) => ({ ...p, [convId]: list }));
        patchConvList((l) =>
          l.map((c) => (c.id === convId ? { ...c, memberCount: list.length } : c)),
        );
      } catch (e) {
        console.error("[chat] fetch members failed:", e);
      } finally {
        setLoadingMembers((p) => ({ ...p, [convId]: false }));
      }
    },
    [patchConvList],
  );

  const activeRawType = rawChats.find((c) => c.id === activeId)?.type;
  useEffect(() => {
    if (isOpen && activeId && activeRawType === "GROUP") {
      fetchGroupMembers(activeId);
    }
  }, [isOpen, activeId, activeRawType, fetchGroupMembers]);

  const upsertMsg = useCallback((cid, m) => {
    setMsgs((p) => {
      const list = p[cid] || [];
      const i = list.findIndex((x) => x.id === m.id || (m.clientMsgId && x.clientMsgId === m.clientMsgId));
      const next = i >= 0 ? list.map((x, idx) => (idx === i ? { ...x, ...m, status: m.status } : x)) : [...list, m];
      return { ...p, [cid]: sortMsgs(next) };
    });
  }, []);

  const mergePage = useCallback((cid, page) => {
    if (!page.length) return;
    const min = page[0].seq, max = page[page.length - 1].seq;
    const ids = new Set(page.map((x) => x.id));
    setMsgs((p) => {
      const kept = (p[cid] || []).filter((x) => !x.seq || x.seq < min || x.seq > max || ids.has(x.id));
      const map = new Map();
      [...kept, ...page].forEach((x) => {
        const key = x.clientMsgId || x.id;
        map.set(key, { ...(map.get(key) || {}), ...x, status: undefined });
      });
      kept.filter((x) => x.status).forEach((x) => map.set(x.clientMsgId, x));
      return { ...p, [cid]: sortMsgs([...map.values()]) };
    });
  }, []);

  const bumpConv = useCallback((m, countUnread) => {
    patchConvList((list) =>
      list.map((c) => c.id !== m.conversationId ? c : {
        ...c,
        lastSeq: m.seq,
        lastMessageAt: m.createdAt,
        lastMessage: {
          body: m.body,
          senderId: m.senderId,
          createdAt: m.createdAt,
          attachments: m.attachments,
        },
        unreadCount: countUnread ? Number(c.unreadCount || 0) + 1 : c.unreadCount,
      }),
    );
  }, [patchConvList]);

  // ---------- socket handlers ----------
  const clearTyping = useCallback((cid, uid) => {
    clearTimeout(typingTimers.current[`${cid}:${uid}`]);
    setTyping((t) => {
      if (!t[cid]?.includes(uid)) return t;
      const rest = t[cid].filter((x) => x !== uid);
      const n = { ...t };
      if (rest.length) n[cid] = rest; else delete n[cid];
      return n;
    });
  }, []);

  const handlers = {
    "message:new": (raw) => {
      const m = normMsg(raw);
      const cid = m.conversationId;
      upsertMsg(cid, m);
      if (m.senderId) clearTyping(cid, m.senderId);
      if (!convsRef.current.some((c) => c.id === cid)) { qc.invalidateQueries({ queryKey: CONV_KEY }); return; }
      const mine = m.senderId === meRef.current;
      const watching = activeRef.current === cid && openRef.current && document.visibilityState === "visible";
      bumpConv(m, !mine && !watching);
    },
    "message:updated": (raw) => {
      const m = normMsg(raw);
      upsertMsg(m.conversationId, m);
      patchConvList((l) => l.map((c) => c.id === m.conversationId && c.lastMessage?.createdAt === m.createdAt
        ? { ...c, lastMessage: { ...c.lastMessage, body: m.body } } : c));
    },
    "message:deleted": ({ id }) => {
      setMsgs((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.filter((x) => x.id !== id)])));
      qc.invalidateQueries({ queryKey: CONV_KEY });
    },
    "receipt:read": ({ conversationId, userId, seq }) => {
      if (userId === meRef.current) return;
      setReadSeq((r) => ({ ...r, [conversationId]: Math.max(r[conversationId] || 0, Number(seq) || 0) }));
    },
    "presence:online": ({ userId }) => setOnline((o) => ({ ...o, [userId]: true })),
    "presence:offline": ({ userId }) => {
      setOnline((o) => { const n = { ...o }; delete n[userId]; return n; });
      setLastSeen((s) => ({ ...s, [userId]: new Date().toISOString() }));
    },
    "presence:snapshot": ({ userIds = [] }) => setOnline(Object.fromEntries(userIds.map((u) => [u, true]))),
    "typing:started": ({ conversationId, userId }) => {
      if (userId === meRef.current) return;
      setTyping((t) => ({ ...t, [conversationId]: [...new Set([...(t[conversationId] || []), userId])] }));
      const key = `${conversationId}:${userId}`;
      clearTimeout(typingTimers.current[key]);
      typingTimers.current[key] = setTimeout(() => clearTyping(conversationId, userId), 5000);
    },
    "typing:stopped": ({ conversationId, userId }) => clearTyping(conversationId, userId),
    "notification:new": (n) => {
      const structural = ["ADDED_TO_GROUP", "REMOVED_FROM_GROUP", "ROLE_CHANGED"].includes(n?.type);
      const unknown = n?.conversationId && !convsRef.current.some((c) => c.id === n.conversationId);
      if (structural || unknown) qc.invalidateQueries({ queryKey: CONV_KEY });
      if (
        structural &&
        n?.conversationId &&
        (n.conversationId === activeRef.current || membersByConvRef.current[n.conversationId])
      ) {
        fetchGroupMembers(n.conversationId, true);
      }
    },
    connect: () => {
      qc.invalidateQueries({ queryKey: CONV_KEY });
      if (activeRef.current) qc.invalidateQueries({ queryKey: [msgModule(activeRef.current)] });
    },
  };

  const convIds = useMemo(() => rawChats.map((c) => c.id), [rawChats]);
  const { connected, emit } = useChatSocket({ enabled: isOpen, conversationIds: convIds, handlers });
  connectedRef.current = connected;
  useEffect(() => () => Object.values(typingTimers.current).forEach(clearTimeout), []);

  // ---------- message history -> store ----------
  useEffect(() => {
    const list = msgQ.data?.messages;
    if (!list || !activeId) return;
    mergePage(activeId, list.map(normMsg));
    setHasMore((h) => (h[activeId] === undefined ? { ...h, [activeId]: list.length >= PAGE } : h));
  }, [msgQ.data, activeId, mergePage]);

  const loadOlder = async () => {
    const list = msgs[activeId] || [];
    const first = list.find((x) => x.seq);
    if (!first || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const { data } = await api.get(`/${msgModule(activeId)}`, { params: { beforeSeq: first.seq, limit: PAGE } });
      const older = (data?.messages || []).map(normMsg);
      older.forEach((m) => upsertMsg(activeId, m));
      setHasMore((h) => ({ ...h, [activeId]: older.length >= PAGE }));
    } catch { /* interceptor / toast handle karta hoga */ }
    setLoadingOlder(false);
  };

  // ---------- view models ----------
  const chats = useMemo(() => rawChats.map((c) => {
    const direct = c.type === "DIRECT";
    const otherId = direct
      ? c.otherUserId || peers[c.id] || (msgs[c.id] || []).find((m) => m.senderId && m.senderId !== me && m.type !== "SYSTEM")?.senderId
      : null;
    const peer = otherId ? userOf(otherId) : null;
    const rawMembers = membersByConv[c.id] ?? (Array.isArray(c.members) ? c.members : null);
    const members = rawMembers ? rawMembers.filter((m) => !m.leftAt) : null;
    const memberCount = members ? members.length : Number(c.memberCount) || 0;
    const lastMessage =
      c.lastMessage ||
      (c.lastMessageBody != null || c.lastMessageAttachmentMime
        ? {
            body: c.lastMessageBody,
            senderId: c.lastMessageSenderId,
            createdAt: c.lastMessageAt,
            attachmentMime: c.lastMessageAttachmentMime,
          }
        : null);
    return {
      id: c.id,
      type: direct ? "direct" : "group",
      name: direct ? c.otherUserName || peer?.name || "Direct chat" : c.name || "Group",
      avatar: direct ? c.otherUserProfile || peer?.avatar : c.avatarUrl,
      otherId,
      members,
      memberCount,
      role: c.role,
      pinned: !!c.isPinned,
      muted: !!c.mutedUntil && new Date(c.mutedUntil) > new Date(),
      unread: Number(c.unreadCount) || 0,
      lastReadSeq: Number(c.lastReadSeq) || 0,
      lastSeq: Number(c.lastSeq) || 0,
      otherLastReadSeq: Number(c.otherLastReadSeq) || 0,
      lastMessageAt: c.lastMessageAt,
      lastMessage,
      time: listTime(c.lastMessageAt),
    };
  }), [rawChats, peers, msgs, me, userOf, membersByConv]);

  const activeChat = chats.find((c) => c.id === activeId);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = { Private: "direct", Groups: "group" };
    return chats
      .filter((c) => {
        if (map[tab] && c.type !== map[tab]) return false;
        if (tab === "Unread" && !c.unread) return false;
        return !q || c.name.toLowerCase().includes(q);
      })
      .sort((a, b) => (b.pinned - a.pinned) || (new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)));
  }, [chats, tab, search]);
  const totalUnread = chats.reduce((n, c) => n + c.unread, 0);

  useEffect(() => {
    if (isOpen && !activeId && !single && visible.length) setActiveId(visible[0].id);
  }, [isOpen, activeId, single, visible]);

  const isOnline = (id) => !!online[id];
  const directOnline = (c) => (c.type === "direct" && c.otherId ? isOnline(c.otherId) : undefined);
  const shownUnread = (c) => (c.id === activeId && (!single || thread) ? 0 : c.unread);

  const preview = (c) => {
    if (typing[c.id]?.length) return null;
    const msgList = msgs[c.id];
    const l = c.lastMessage || (msgList?.length ? msgList[msgList.length - 1] : null);
    if (!l) return "";
    let body = l.body;
    if (!body) {
      if (l.attachments?.length > 1) {
        body = `${l.attachments.length} files`;
      } else if (l.attachments?.length === 1) {
        body = KIND_LABEL[l.attachments[0].kind || getAttachmentKind(l.attachments[0].mimeType)] || "File";
      } else if (l.attachmentMime) {
        body = KIND_LABEL[getAttachmentKind(l.attachmentMime)] || "File";
      } else {
        body = "Message deleted";
      }
    }
    if (l.senderId === me) return `You: ${body}`;
    return c.type === "direct" ? body : `${userOf(l.senderId).name.split(" ")[0]}: ${body}`;
  };

  // ---------- mark read ----------
  const activeMsgs = msgs[activeId] || [];
  useEffect(() => {
    if (!isOpen || !activeId || !activeChat || document.visibilityState !== "visible") return;
    const seqs = activeMsgs.filter((m) => m.seq).map((m) => m.seq);
    const maxSeq = seqs.length ? Math.max(...seqs) : 0;
    if (!maxSeq || maxSeq <= activeChat.lastReadSeq || (readSent.current[activeId] || 0) >= maxSeq) return;
    readSent.current[activeId] = maxSeq;
    act.mutateAsync({ url: `/chats/conversations/${activeId}/read`, data: { seq: maxSeq } })
      .then(() => patchConvList((l) => l.map((c) => c.id === activeId
        ? { ...c, lastReadSeq: Math.max(Number(c.lastReadSeq) || 0, maxSeq), unreadCount: Math.max(0, Number(c.lastSeq) - maxSeq) } : c)))
      .catch(() => { readSent.current[activeId] = 0; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMsgs, activeId, isOpen, vis, activeChat?.lastReadSeq]);

  // ---------- tick status ----------
  const statusOf = (m) => {
    if (m.status) return m.status;
    const read = Math.max(readSeq[activeId] || 0, activeChat?.otherLastReadSeq || 0);
    if (m.seq && m.seq <= read) return "read";
    if (activeChat?.type === "direct" ? isOnline(activeChat.otherId) : (activeChat?.members || []).some((x) => x.userId !== me && isOnline(x.userId)))
      return "delivered";
    return "sent";
  };

  // ---------- attachment picker helpers ----------
  const clearFiles = useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => f.url && URL.revokeObjectURL(f.url));
      return [];
    });
  }, []);

  const onPickFiles = useCallback((fileList) => {
    const picked = Array.from(fileList || []);
    if (!picked.length) return;
    setFiles((prev) => {
      const remaining = MAX_FILES - prev.length;
      if (remaining <= 0) {
        notify({ type: "error", message: `Maximum ${MAX_FILES} files allowed per message` });
        return prev;
      }
      const allowed = picked.slice(0, remaining);
      if (picked.length > remaining) {
        notify({ type: "error", message: `Only ${MAX_FILES} files can be attached at once` });
      }
      const mapped = allowed.map((file) => {
        const kind = getAttachmentKind(file.type);
        return {
          id: uuid(),
          file,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          kind,
          url: kind === "IMAGE" || kind === "VIDEO" || kind === "AUDIO" ? URL.createObjectURL(file) : null,
        };
      });
      return [...prev, ...mapped];
    });
  }, []);

  const onRemoveFile = useCallback((id) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  // ---------- actions ----------
  const openChat = (id) => {
    setActiveId(id);
    setThread(true);
    setShowEmoji(false);
    setShowMembersPopup(false);
    setEditing(null);
    setRenaming(null);
    setDraft("");
    clearFiles();
  };

  const stopTyping = () => {
    clearTimeout(myTypingTimer.current);
    if (iAmTyping.current && activeId) emit("typing:stop", { conversationId: activeId });
    iAmTyping.current = false;
  };
  const onDraft = (v) => {
    setDraft(v);
    if (!activeId || editing) return;
    if (!iAmTyping.current && v) { iAmTyping.current = true; emit("typing:start", { conversationId: activeId }); }
    clearTimeout(myTypingTimer.current);
    myTypingTimer.current = setTimeout(stopTyping, 2000);
  };

  const postMessage = (cid, clientMsgId, body, rawFiles = []) => {
    if (rawFiles.length > 0) {
      const fd = new FormData();
      fd.append("clientMsgId", clientMsgId);
      if (body) fd.append("body", body);
      rawFiles.forEach((f) => fd.append("attachments", f));

      return api
        .post(`/chats/conversations/${cid}/messages`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then((res) => {
          const payload = res?.data?.data || res?.data || res;
          const m = normMsg(payload);
          const pending = pendingUploadFilesRef.current[clientMsgId];
          if (pending) {
            pending.blobUrls.forEach((u) => URL.revokeObjectURL(u));
            delete pendingUploadFilesRef.current[clientMsgId];
          }
          upsertMsg(cid, m);
          bumpConv(m, false);
        })
        .catch((err) => {
          const msg = err?.response?.data?.message;
          if (msg) notify({ type: "error", message: msg });
          upsertMsg(cid, { id: `tmp-${clientMsgId}`, clientMsgId, status: "failed" });
        });
    }

    return act
      .mutateAsync({ url: `/chats/conversations/${cid}/messages`, data: { clientMsgId, body } })
      .then((res) => {
        const m = normMsg(res.data);
        upsertMsg(cid, m);
        bumpConv(m, false);
      })
      .catch(() => upsertMsg(cid, { id: `tmp-${clientMsgId}`, clientMsgId, status: "failed" }));
  };

  const sendNew = (body, pendingFiles = []) => {
    const cid = activeId, clientMsgId = uuid();
    const rawFiles = pendingFiles.map((f) => f.file);
    const optAttachments = pendingFiles.map((f) => ({
      id: f.id,
      fileName: f.fileName,
      mimeType: f.mimeType,
      sizeBytes: f.sizeBytes,
      kind: f.kind,
      url: f.url,
    }));

    if (rawFiles.length > 0) {
      pendingUploadFilesRef.current[clientMsgId] = {
        rawFiles,
        blobUrls: pendingFiles.map((f) => f.url).filter(Boolean),
      };
    }

    upsertMsg(cid, {
      id: `tmp-${clientMsgId}`,
      clientMsgId,
      conversationId: cid,
      senderId: me,
      type: "TEXT",
      body: body || null,
      attachments: optAttachments,
      createdAt: new Date().toISOString(),
      status: "sending",
    });
    postMessage(cid, clientMsgId, body, rawFiles);
  };

  const handleSend = () => {
    const t = draft.trim();
    if (!activeChat) return;
    if (editing) {
      if (!t) return;
      stopTyping();
      setShowEmoji(false);
      const cid = activeId, id = editing.id;
      patchApi.mutateAsync({ endpoint: `/chats/conversations/${cid}/messages`, id, data: { body: t } })
        .then((res) => res?.data && upsertMsg(cid, normMsg(res.data)))
        .catch(() => { });
      setEditing(null);
      setDraft("");
      return;
    }

    if (!t && files.length === 0) return;
    stopTyping();
    setShowEmoji(false);
    const toSend = files;
    setFiles([]);
    setDraft("");
    sendNew(t, toSend);
  };

  const retry = (m) => {
    const rawFiles = pendingUploadFilesRef.current[m.clientMsgId]?.rawFiles || [];
    upsertMsg(activeId, { id: m.id, clientMsgId: m.clientMsgId, status: "sending" });
    postMessage(activeId, m.clientMsgId, m.body || "", rawFiles);
  };
  const startEdit = (m) => { setEditing({ id: m.id }); setDraft(m.body || ""); };
  const removeMsg = (m) => {
    if (!window.confirm("Delete this message for everyone?")) return;
    delApi.mutateAsync({ endpoint: `/chats/conversations/${activeId}/messages/${m.id}`, id: m.id })
      .then(() => setMsgs((p) => ({ ...p, [activeId]: (p[activeId] || []).filter((x) => x.id !== m.id) })))
      .catch(() => { });
  };

  const togglePin = () => {
    const next = !activeChat.pinned;
    patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, isPinned: next } : c)));
    act.mutateAsync({ method: "patch", url: `/chats/conversations/${activeId}/pin`, data: { isPinned: next } })
      .catch(() => qc.invalidateQueries({ queryKey: CONV_KEY }));
  };
  const toggleMute = () => {
    const until = activeChat.muted ? null : new Date(Date.now() + 8 * 3600 * 1000).toISOString();
    patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, mutedUntil: until } : c)));
    act.mutateAsync({ method: "patch", url: `/chats/conversations/${activeId}/mute`, data: { mutedUntil: until } })
      .catch(() => qc.invalidateQueries({ queryKey: CONV_KEY }));
  };

  const saveRename = () => {
    const name = (renaming || "").trim();
    if (name.length < 2 || name === activeChat.name) { setRenaming(null); return; }
    patchApi.mutateAsync({ endpoint: "/chats/conversations", id: activeId, data: { name } })
      .then(() => patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, name } : c))))
      .catch(() => { });
    setRenaming(null);
  };

  const removeMember = (userId, self = false) => {
    if (!window.confirm(self ? "Leave this group?" : "Remove this member?")) return;
    const cid = activeId;
    delMember.mutateAsync({ endpoint: `/chats/groups/${cid}/members/${userId}`, id: userId })
      .then((res) => {
        if (self) {
          patchConvList((l) => l.filter((c) => c.id !== cid));
          setMembersByConv((p) => { const n = { ...p }; delete n[cid]; return n; });
          setActiveId(null);
          setThread(false);
          setShowInfo(false);
          setShowMembersPopup(false);
        } else {
          const updated = res?.members || res?.data?.members;
          const next = Array.isArray(updated)
            ? updated.filter((m) => !m.leftAt)
            : (membersByConvRef.current[cid] || []).filter((m) => m.userId !== userId);
          setMembersByConv((p) => ({ ...p, [cid]: next }));
          patchConvList((l) => l.map((c) => (c.id === cid ? { ...c, memberCount: next.length } : c)));
        }
      })
      .catch(() => { });
  };

  const changeRole = (userId, role) => {
    const cid = activeId;
    return patchApi.mutateAsync({ endpoint: `/chats/groups/${cid}/members/${userId}/role`, data: { role } })
      .then(() => {
        setMembersByConv((p) => ({
          ...p,
          [cid]: (p[cid] || []).map((m) => (m.userId === userId ? { ...m, role } : m)),
        }));
      })
      .catch(() => { });
  };

  // ---------- new chat / add members ----------
  const createChat = () => {
    const { type, name, sel } = nc;
    const fail = (what) => (e) => {
      console.error(`[chat] ${what} failed:`, e?.response?.status, e?.response?.data || e);
    };

    if (type === "direct") {
      if (!sel.length) return;
      const uid = sel[0];
      act.mutateAsync({ url: "/chats/conversations/direct", data: { participantId: uid } })
        .then((res) => {
          const c = res?.conversation || res?.data?.conversation || res?.data;
          if (!c?.id) { console.error("[chat] unexpected direct response", res); qc.invalidateQueries({ queryKey: CONV_KEY }); setNc(null); return; }
          setPeers((p) => ({ ...p, [c.id]: uid }));
          patchConvList((l) => l.some((x) => x.id === c.id) ? l : [{
            id: c.id, type: "DIRECT", name: null, avatarUrl: null, lastMessageAt: null, lastSeq: 0,
            lastReadSeq: 0, unreadCount: 0, isPinned: false, mutedUntil: null, role: "MEMBER", otherUserId: uid,
          }, ...l]);
          qc.invalidateQueries({ queryKey: CONV_KEY });
          setTab("All");
          openChat(c.id);
          setNc(null);
        }).catch(fail("create direct"));
    } else if (type === "group") {
      if (name.trim().length < 2) {
        notify({ type: "error", message: "Group name must be at least 2 characters" });
        return;
      }
      groupCreate.mutateAsync({ body: { name: name.trim(), memberIds: sel } })
        .then((res) => {
          const g = res?.group || res?.data?.group || res?.data;
          if (!g?.id) { console.error("[chat] unexpected group response", res); qc.invalidateQueries({ queryKey: CONV_KEY }); setNc(null); return; }
          const initialMembers = Array.isArray(g.members) ? g.members.filter((m) => !m.leftAt) : null;
          if (initialMembers) {
            setMembersByConv((p) => ({ ...p, [g.id]: initialMembers }));
          }
          patchConvList((l) => l.some((x) => x.id === g.id) ? l : [{
            id: g.id, type: "GROUP", name: g.name, avatarUrl: null, lastMessageAt: g.createdAt, lastSeq: 0,
            lastReadSeq: 0, unreadCount: 0, isPinned: false, mutedUntil: null, role: "OWNER",
            memberCount: initialMembers?.length ?? sel.length + 1,
          }, ...l]);
          setTab("All");
          openChat(g.id);
          setNc(null);
        }).catch(fail("create group"));
    } else if (type === "add") {
      if (!sel.length) return;
      const cid = activeId;
      act.mutateAsync({ url: `/chats/groups/${cid}/members`, data: { memberIds: sel } })
        .then((res) => {
          const updated = res?.members || res?.data?.members;
          if (Array.isArray(updated)) {
            const active = updated.filter((m) => !m.leftAt);
            setMembersByConv((p) => ({ ...p, [cid]: active }));
            patchConvList((l) => l.map((c) => (c.id === cid ? { ...c, memberCount: active.length } : c)));
          } else {
            fetchGroupMembers(cid, true);
          }
          setNc(null);
        })
        .catch(fail("add members"));
    }
  };

  // ---------- scroll ----------
  const lastMsgId = activeMsgs.length ? activeMsgs[activeMsgs.length - 1].id : null;
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); },
    [activeId, lastMsgId, typing[activeId]?.length]);

  // ---------- header subtitle ----------
  const subtitle = () => {
    if (!activeChat) return "";
    const t = typing[activeChat.id];
    if (t?.length) {
      return <span className="text-[#3a47c9]">{activeChat.type === "direct" ? "typing" : `${userOf(t[0]).name.split(" ")[0]} is typing`} <Dots /></span>;
    }
    if (activeChat.type === "direct") {
      if (isOnline(activeChat.otherId)) return <span className="text-[#14a37f]">Online</span>;
      return lastSeen[activeChat.otherId] ? `Last seen ${listTime(lastSeen[activeChat.otherId])} ${fmtTime(lastSeen[activeChat.otherId])}` : "Offline";
    }
    if (activeChat.members?.length) {
      return activeChat.members.map((m) => resolveMemberUser(m).name).join(", ");
    }
    if (activeChat.memberCount > 0) {
      return `${activeChat.memberCount} ${activeChat.memberCount === 1 ? "member" : "members"}`;
    }
    return "Group";
  };

  const connecting = !connected && !convQ.isLoading;

  if (!isOpen) return null;

  const memberIdSet = new Set((activeChat?.members || []).map((m) => m.userId));
  const pickerUsers = dir.filter((u) => u.id !== me && (nc?.type !== "add" || !memberIdSet.has(u.id)));
  const canManage = activeChat?.role === "OWNER" || activeChat?.role === "ADMIN";

  return (
    <div className="fixed inset-0 z-[9999]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .chat-section-override{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
        .cs-noscroll{scrollbar-width:none;-ms-overflow-style:none}
        .cs-noscroll::-webkit-scrollbar{display:none}
        @keyframes cs-in{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
        .cs-panel{animation:cs-in .22s ease-out}
        .cs-hdr{container-type:inline-size}
        .cs-btxt{display:none}
        @container (min-width:560px){.cs-btxt{display:inline}}
        .cs-msg:hover .cs-acts{opacity:1}
        @media (prefers-reduced-motion:reduce){.cs-panel{animation:none}}
      `}</style>

      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />

      <div
        className="cs-panel chat-section-override absolute right-0 top-0 flex flex-col bg-[#eef1f6] text-[#17202e] overflow-hidden shadow-2xl transition-[width] duration-300"
        style={{ width: panelW, maxWidth: "100vw", height: "100dvh" }}
      >
        {/* top bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-[#e3e8f0] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#3a47c9] text-white flex items-center justify-center">
              <MessageCircle size={17} />
            </div>
            <h1 className="text-[17px] font-bold">Messages</h1>
            {connecting && (
              <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Reconnecting…</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            {canHalf && (
              <button
                title={full ? "Half screen" : "Full screen"}
                onClick={() => setFull((f) => !f)}
                className="p-2 rounded-lg hover:bg-slate-100 hover:text-slate-700"
              >
                {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}
            <button title="Close" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 hover:text-slate-700">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="relative flex flex-1 min-h-0 w-full">
          <ChatList
            single={single}
            thread={thread}
            search={search}
            setSearch={setSearch}
            onOpenNewChat={() => setNc({ type: "direct", name: "", sel: [] })}
            tab={tab}
            setTab={setTab}
            totalUnread={totalUnread}
            isLoading={convQ.isLoading}
            isError={convQ.isError}
            onRetry={() => convQ.refetch()}
            visible={visible}
            activeId={activeId}
            openChat={openChat}
            directOnline={directOnline}
            preview={preview}
            shownUnread={shownUnread}
          />

          <ChatThread
            single={single}
            thread={thread}
            setThread={setThread}
            activeChat={activeChat}
            directOnline={directOnline}
            subtitle={subtitle}
            onSubtitleClick={() => setShowMembersPopup(true)}
            showInfo={showInfo}
            setShowInfo={setShowInfo}
            hasMore={!!hasMore[activeId]}
            loadOlder={loadOlder}
            loadingOlder={loadingOlder}
            isLoading={msgQ.isLoading}
            isError={msgQ.isError}
            onRetry={() => msgQ.refetch()}
            activeMsgs={activeMsgs}
            me={me}
            currentUser={currentUser}
            userMap={userMap}
            userOf={userOf}
            startEdit={startEdit}
            removeMsg={removeMsg}
            retry={retry}
            statusOf={statusOf}
            typingUsers={activeChat ? typing[activeChat.id] : []}
            bottomRef={bottomRef}
            editing={editing}
            onCancelEdit={() => { setEditing(null); setDraft(""); }}
            showEmoji={showEmoji}
            setShowEmoji={setShowEmoji}
            draft={draft}
            onDraft={onDraft}
            onAddEmoji={(e) => setDraft((d) => d + e)}
            files={files}
            onPickFiles={onPickFiles}
            onRemoveFile={onRemoveFile}
            handleSend={handleSend}
          />

          {showInfo && activeChat && (
            <ChatInfoPanel
              overlayInfo={overlayInfo}
              onClose={() => setShowInfo(false)}
              activeChat={activeChat}
              membersLoading={!!loadingMembers[activeChat.id]}
              resolveMemberUser={resolveMemberUser}
              renaming={renaming}
              setRenaming={setRenaming}
              saveRename={saveRename}
              canManage={canManage}
              togglePin={togglePin}
              toggleMute={toggleMute}
              userMap={userMap}
              onOpenAddMembers={() => setNc({ type: "add", name: "", sel: [] })}
              me={me}
              currentUser={currentUser}
              userOf={userOf}
              isOnline={isOnline}
              changeRole={changeRole}
              removeMember={removeMember}
            />
          )}
        </div>

        {showMembersPopup && activeChat?.type === "group" && (
          <GroupMembersModal
            activeChat={activeChat}
            members={activeChat.members}
            loading={!!loadingMembers[activeChat.id]}
            me={me}
            canManage={canManage}
            resolveMemberUser={resolveMemberUser}
            isOnline={isOnline}
            onClose={() => setShowMembersPopup(false)}
            onOpenAddMembers={() => setNc({ type: "add", name: "", sel: [] })}
            changeRole={changeRole}
            removeMember={removeMember}
          />
        )}

        {nc && (
          <NewChatModal
            nc={nc}
            setNc={setNc}
            usersLoading={usersQ.isLoading}
            pickerUsers={pickerUsers}
            createChat={createChat}
            isSubmitting={act.isPending || groupCreate.isPending}
          />
        )}
      </div>
    </div>
  );
};

export default ChatSection;

// import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import { useQueryClient } from "@tanstack/react-query";
// import { MessageCircle, X, Maximize2, Minimize2 } from "lucide-react";

// import api from "@/services/api";
// import { notify } from "@/components/Notify";
// import { useFetch, useCreate, usePatch, useDelete } from "@/hooks/api";
// import {
//   CONV_MODULE, CONV_KEY, msgModule, USERS_ENDPOINT,
//   useChatSocket, useChatAction, getMyIdFromToken,
// } from "@/hooks/api/useChat";

// import { PAGE, uuid, fmtTime, listTime, normMsg, sortMsgs, normUsers } from "./chatHelpers";
// import { Dots } from "./ChatPrimitives";
// import ChatList from "./ChatList";
// import ChatThread from "./ChatThread";
// import ChatInfoPanel from "./ChatInfoPanel";
// import NewChatModal from "./NewChatModal";
// import GroupMembersModal from "./GroupMembersModal";

// const ChatSection = ({ isOpen, onClose, currentUser }) => {
//   const qc = useQueryClient();

//   const [tab, setTab] = useState("All");
//   const [search, setSearch] = useState("");
//   const [activeId, setActiveId] = useState(null);
//   const [draft, setDraft] = useState("");
//   const [showEmoji, setShowEmoji] = useState(false);
//   const [full, setFull] = useState(false);
//   const [showInfo, setShowInfo] = useState(false);
//   const [nc, setNc] = useState(null); // modal {type: direct|group|add, name, sel}
//   const [vw, setVw] = useState(typeof window !== "undefined" ? window.innerWidth : 1280);
//   const [thread, setThread] = useState(false);
//   const [editing, setEditing] = useState(null); // {id}
//   const [renaming, setRenaming] = useState(null); // string | null

//   // live / local state
//   const [msgs, setMsgs] = useState({}); // { convId: Message[] }
//   const [hasMore, setHasMore] = useState({});
//   const [loadingOlder, setLoadingOlder] = useState(false);
//   const [typing, setTyping] = useState({}); // { convId: [userId] }
//   const [online, setOnline] = useState({}); // { userId: true }
//   const [lastSeen, setLastSeen] = useState({}); // { userId: iso }
//   const [readSeq, setReadSeq] = useState({}); // { convId: seq jo dusre ne read kiya }
//   const [peers, setPeers] = useState({}); // { convId: otherUserId } (jab backend otherUserId na de)
//   const [vis, setVis] = useState(0);

//   // group members state
//   const [membersByConv, setMembersByConv] = useState({}); // { convId: Member[] }
//   const [loadingMembers, setLoadingMembers] = useState({}); // { convId: boolean }
//   const [showMembersPopup, setShowMembersPopup] = useState(false);

//   const membersByConvRef = useRef(membersByConv);
//   membersByConvRef.current = membersByConv;

//   const me = currentUser?.id || getMyIdFromToken();

//   // ---------- responsive ----------
//   useEffect(() => {
//     const r = () => setVw(window.innerWidth);
//     const k = (e) => {
//       if (e.key !== "Escape") return;
//       if (nc) setNc(null);
//       else if (showMembersPopup) setShowMembersPopup(false);
//       else if (editing) { setEditing(null); setDraft(""); }
//       else onClose?.();
//     };
//     const v = () => setVis((x) => x + 1);
//     window.addEventListener("resize", r);
//     window.addEventListener("keydown", k);
//     document.addEventListener("visibilitychange", v);
//     return () => {
//       window.removeEventListener("resize", r);
//       window.removeEventListener("keydown", k);
//       document.removeEventListener("visibilitychange", v);
//     };
//   }, [nc, showMembersPopup, editing, onClose]);
//   const canHalf = vw >= 1024;
//   const panelW = full || !canHalf ? vw : Math.round(vw * 0.75);
//   const single = panelW < 760;
//   const overlayInfo = panelW < 1000;

//   // ---------- refs ----------
//   const activeRef = useRef(activeId);
//   const meRef = useRef(me);
//   const openRef = useRef(isOpen);
//   const convsRef = useRef([]);
//   const connectedRef = useRef(false);
//   const readSent = useRef({});
//   const typingTimers = useRef({});
//   const myTypingTimer = useRef(null);
//   const iAmTyping = useRef(false);
//   const bottomRef = useRef(null);
//   activeRef.current = activeId;
//   meRef.current = me;
//   openRef.current = isOpen;

//   // ---------- API: queries (useFetch) ----------
//   const convQ = useFetch(CONV_MODULE, null, {}, {
//     enabled: isOpen,
//     refetchOnWindowFocus: true,
//     refetchInterval: () => (connectedRef.current ? false : 20000),
//   });
//   const usersQ = useFetch(USERS_ENDPOINT, null, { limit: 200 }, { enabled: isOpen, staleTime: 5 * 60 * 1000 });
//   const msgQ = useFetch(activeId ? msgModule(activeId) : null, null, { limit: PAGE }, {
//     enabled: isOpen && !!activeId,
//     staleTime: 0,
//     refetchOnMount: "always",
//     refetchOnWindowFocus: false,
//   });

//   const rawChats = useMemo(() => convQ.data?.conversations ?? [], [convQ.data]);
//   convsRef.current = rawChats;

//   // ---------- API: mutations ----------
//   const act = useChatAction();
//   const groupCreate = useCreate("chats/groups", CONV_MODULE, "Group", "Group created");
//   const patchApi = usePatch({ queryKey: CONV_MODULE, moduleName: "Message" });
//   const delApi = useDelete(CONV_MODULE, "Message");
//   const delMember = useDelete(CONV_MODULE, "Member", "Member removed");

//   // ---------- users directory ----------
//   const dir = useMemo(() => normUsers(usersQ.data), [usersQ.data]);
//   const userMap = useMemo(() => Object.fromEntries(dir.map((u) => [u.id, u])), [dir]);
//   const userOf = useCallback(
//     (id) => userMap[id] || { id, name: id === me ? currentUser?.name || "You" : "Unknown user", avatar: null },
//     [userMap, me, currentUser],
//   );

//   const resolveMemberUser = useCallback(
//     (mb) => {
//       const isMe = mb.userId === me;
//       const fromApi = mb.user;
//       const fromDir = userMap[mb.userId];
//       return {
//         id: mb.userId,
//         name: isMe
//           ? "You"
//           : fromApi?.name?.trim() || fromDir?.name || fromApi?.username || "Unknown user",
//         username: fromApi?.username || "",
//         avatar: isMe
//           ? currentUser?.avatar || fromApi?.profile || fromDir?.avatar || null
//           : fromApi?.profile || fromDir?.avatar || null,
//       };
//     },
//     [me, userMap, currentUser],
//   );

//   // ---------- cache + message store helpers ----------
//   const patchConvList = useCallback((fn) => {
//     qc.setQueryData(CONV_KEY, (old) => {
//       const base = old || { success: true, conversations: [] };
//       return { ...base, conversations: fn(base.conversations || []) };
//     });
//   }, [qc]);

//   const fetchGroupMembers = useCallback(
//     async (convId, force = false) => {
//       if (!convId) return;
//       if (!force && membersByConvRef.current[convId]) return;
//       setLoadingMembers((p) => ({ ...p, [convId]: true }));
//       try {
//         const { data } = await api.get(`/chats/conversations/${convId}/members`);
//         const list = (data?.members || data?.data?.members || []).filter((m) => !m.leftAt);
//         setMembersByConv((p) => ({ ...p, [convId]: list }));
//         patchConvList((l) =>
//           l.map((c) => (c.id === convId ? { ...c, memberCount: list.length } : c)),
//         );
//       } catch (e) {
//         console.error("[chat] fetch members failed:", e);
//       } finally {
//         setLoadingMembers((p) => ({ ...p, [convId]: false }));
//       }
//     },
//     [patchConvList],
//   );

//   const activeRawType = rawChats.find((c) => c.id === activeId)?.type;
//   useEffect(() => {
//     if (isOpen && activeId && activeRawType === "GROUP") {
//       fetchGroupMembers(activeId);
//     }
//   }, [isOpen, activeId, activeRawType, fetchGroupMembers]);

//   const upsertMsg = useCallback((cid, m) => {
//     setMsgs((p) => {
//       const list = p[cid] || [];
//       const i = list.findIndex((x) => x.id === m.id || (m.clientMsgId && x.clientMsgId === m.clientMsgId));
//       const next = i >= 0 ? list.map((x, idx) => (idx === i ? { ...x, ...m, status: m.status } : x)) : [...list, m];
//       return { ...p, [cid]: sortMsgs(next) };
//     });
//   }, []);

//   const mergePage = useCallback((cid, page) => {
//     if (!page.length) return;
//     const min = page[0].seq, max = page[page.length - 1].seq;
//     const ids = new Set(page.map((x) => x.id));
//     setMsgs((p) => {
//       const kept = (p[cid] || []).filter((x) => !x.seq || x.seq < min || x.seq > max || ids.has(x.id));
//       const map = new Map();
//       [...kept, ...page].forEach((x) => {
//         const key = x.clientMsgId || x.id;
//         map.set(key, { ...(map.get(key) || {}), ...x, status: undefined });
//       });
//       kept.filter((x) => x.status).forEach((x) => map.set(x.clientMsgId, x));
//       return { ...p, [cid]: sortMsgs([...map.values()]) };
//     });
//   }, []);

//   const bumpConv = useCallback((m, countUnread) => {
//     patchConvList((list) =>
//       list.map((c) => c.id !== m.conversationId ? c : {
//         ...c,
//         lastSeq: m.seq,
//         lastMessageAt: m.createdAt,
//         lastMessage: { body: m.body, senderId: m.senderId, createdAt: m.createdAt },
//         unreadCount: countUnread ? Number(c.unreadCount || 0) + 1 : c.unreadCount,
//       }),
//     );
//   }, [patchConvList]);

//   // ---------- socket handlers ----------
//   const clearTyping = useCallback((cid, uid) => {
//     clearTimeout(typingTimers.current[`${cid}:${uid}`]);
//     setTyping((t) => {
//       if (!t[cid]?.includes(uid)) return t;
//       const rest = t[cid].filter((x) => x !== uid);
//       const n = { ...t };
//       if (rest.length) n[cid] = rest; else delete n[cid];
//       return n;
//     });
//   }, []);

//   const handlers = {
//     "message:new": (raw) => {
//       const m = normMsg(raw);
//       const cid = m.conversationId;
//       upsertMsg(cid, m);
//       if (m.senderId) clearTyping(cid, m.senderId);
//       if (!convsRef.current.some((c) => c.id === cid)) { qc.invalidateQueries({ queryKey: CONV_KEY }); return; }
//       const mine = m.senderId === meRef.current;
//       const watching = activeRef.current === cid && openRef.current && document.visibilityState === "visible";
//       bumpConv(m, !mine && !watching);
//     },
//     "message:updated": (raw) => {
//       const m = normMsg(raw);
//       upsertMsg(m.conversationId, m);
//       patchConvList((l) => l.map((c) => c.id === m.conversationId && c.lastMessage?.createdAt === m.createdAt
//         ? { ...c, lastMessage: { ...c.lastMessage, body: m.body } } : c));
//     },
//     "message:deleted": ({ id }) => {
//       setMsgs((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.filter((x) => x.id !== id)])));
//       qc.invalidateQueries({ queryKey: CONV_KEY });
//     },
//     "receipt:read": ({ conversationId, userId, seq }) => {
//       if (userId === meRef.current) return;
//       setReadSeq((r) => ({ ...r, [conversationId]: Math.max(r[conversationId] || 0, Number(seq) || 0) }));
//     },
//     "presence:online": ({ userId }) => setOnline((o) => ({ ...o, [userId]: true })),
//     "presence:offline": ({ userId }) => {
//       setOnline((o) => { const n = { ...o }; delete n[userId]; return n; });
//       setLastSeen((s) => ({ ...s, [userId]: new Date().toISOString() }));
//     },
//     "presence:snapshot": ({ userIds = [] }) => setOnline(Object.fromEntries(userIds.map((u) => [u, true]))),
//     "typing:started": ({ conversationId, userId }) => {
//       if (userId === meRef.current) return;
//       setTyping((t) => ({ ...t, [conversationId]: [...new Set([...(t[conversationId] || []), userId])] }));
//       const key = `${conversationId}:${userId}`;
//       clearTimeout(typingTimers.current[key]);
//       typingTimers.current[key] = setTimeout(() => clearTyping(conversationId, userId), 5000);
//     },
//     "typing:stopped": ({ conversationId, userId }) => clearTyping(conversationId, userId),
//     "notification:new": (n) => {
//       const structural = ["ADDED_TO_GROUP", "REMOVED_FROM_GROUP", "ROLE_CHANGED"].includes(n?.type);
//       const unknown = n?.conversationId && !convsRef.current.some((c) => c.id === n.conversationId);
//       if (structural || unknown) qc.invalidateQueries({ queryKey: CONV_KEY });
//       if (
//         structural &&
//         n?.conversationId &&
//         (n.conversationId === activeRef.current || membersByConvRef.current[n.conversationId])
//       ) {
//         fetchGroupMembers(n.conversationId, true);
//       }
//     },
//     connect: () => {
//       qc.invalidateQueries({ queryKey: CONV_KEY });
//       if (activeRef.current) qc.invalidateQueries({ queryKey: [msgModule(activeRef.current)] });
//     },
//   };

//   const convIds = useMemo(() => rawChats.map((c) => c.id), [rawChats]);
//   const { connected, emit } = useChatSocket({ enabled: isOpen, conversationIds: convIds, handlers });
//   connectedRef.current = connected;
//   useEffect(() => () => Object.values(typingTimers.current).forEach(clearTimeout), []);

//   // ---------- message history -> store ----------
//   useEffect(() => {
//     const list = msgQ.data?.messages;
//     if (!list || !activeId) return;
//     mergePage(activeId, list.map(normMsg));
//     setHasMore((h) => (h[activeId] === undefined ? { ...h, [activeId]: list.length >= PAGE } : h));
//   }, [msgQ.data, activeId, mergePage]);

//   const loadOlder = async () => {
//     const list = msgs[activeId] || [];
//     const first = list.find((x) => x.seq);
//     if (!first || loadingOlder) return;
//     setLoadingOlder(true);
//     try {
//       const { data } = await api.get(`/${msgModule(activeId)}`, { params: { beforeSeq: first.seq, limit: PAGE } });
//       const older = (data?.messages || []).map(normMsg);
//       older.forEach((m) => upsertMsg(activeId, m));
//       setHasMore((h) => ({ ...h, [activeId]: older.length >= PAGE }));
//     } catch { /* interceptor / toast handle karta hoga */ }
//     setLoadingOlder(false);
//   };

//   // ---------- view models ----------
//   const chats = useMemo(() => rawChats.map((c) => {
//     const direct = c.type === "DIRECT";
//     const otherId = direct
//       ? c.otherUserId || peers[c.id] || (msgs[c.id] || []).find((m) => m.senderId && m.senderId !== me && m.type !== "SYSTEM")?.senderId
//       : null;
//     const peer = otherId ? userOf(otherId) : null;
//     const rawMembers = membersByConv[c.id] ?? (Array.isArray(c.members) ? c.members : null);
//     const members = rawMembers ? rawMembers.filter((m) => !m.leftAt) : null;
//     const memberCount = members ? members.length : Number(c.memberCount) || 0;
//     return {
//       id: c.id,
//       type: direct ? "direct" : "group",
//       name: direct ? peer?.name || "Direct chat" : c.name || "Group",
//       avatar: direct ? peer?.avatar : c.avatarUrl,
//       otherId,
//       members,
//       memberCount,
//       role: c.role,
//       pinned: !!c.isPinned,
//       muted: !!c.mutedUntil && new Date(c.mutedUntil) > new Date(),
//       unread: Number(c.unreadCount) || 0,
//       lastReadSeq: Number(c.lastReadSeq) || 0,
//       lastSeq: Number(c.lastSeq) || 0,
//       otherLastReadSeq: Number(c.otherLastReadSeq) || 0,
//       lastMessageAt: c.lastMessageAt,
//       lastMessage: c.lastMessage,
//       time: listTime(c.lastMessageAt),
//     };
//   }), [rawChats, peers, msgs, me, userOf, membersByConv]);

//   const activeChat = chats.find((c) => c.id === activeId);
//   const visible = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     const map = { Private: "direct", Groups: "group" };
//     return chats
//       .filter((c) => {
//         if (map[tab] && c.type !== map[tab]) return false;
//         if (tab === "Unread" && !c.unread) return false;
//         return !q || c.name.toLowerCase().includes(q);
//       })
//       .sort((a, b) => (b.pinned - a.pinned) || (new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)));
//   }, [chats, tab, search]);
//   const totalUnread = chats.reduce((n, c) => n + c.unread, 0);

//   useEffect(() => {
//     if (isOpen && !activeId && !single && visible.length) setActiveId(visible[0].id);
//   }, [isOpen, activeId, single, visible]);

//   const isOnline = (id) => !!online[id];
//   const directOnline = (c) => (c.type === "direct" && c.otherId ? isOnline(c.otherId) : undefined);
//   const shownUnread = (c) => (c.id === activeId && (!single || thread) ? 0 : c.unread);

//   const preview = (c) => {
//     if (typing[c.id]?.length) return null;
//     const msgList = msgs[c.id];
//     const l = c.lastMessage || (msgList?.length ? msgList[msgList.length - 1] : null);
//     if (!l) return "";
//     const body = l.body ?? "Message deleted";
//     if (l.senderId === me) return `You: ${body}`;
//     return c.type === "direct" ? body : `${userOf(l.senderId).name.split(" ")[0]}: ${body}`;
//   };

//   // ---------- mark read ----------
//   const activeMsgs = msgs[activeId] || [];
//   useEffect(() => {
//     if (!isOpen || !activeId || !activeChat || document.visibilityState !== "visible") return;
//     const seqs = activeMsgs.filter((m) => m.seq).map((m) => m.seq);
//     const maxSeq = seqs.length ? Math.max(...seqs) : 0;
//     if (!maxSeq || maxSeq <= activeChat.lastReadSeq || (readSent.current[activeId] || 0) >= maxSeq) return;
//     readSent.current[activeId] = maxSeq;
//     act.mutateAsync({ url: `/chats/conversations/${activeId}/read`, data: { seq: maxSeq } })
//       .then(() => patchConvList((l) => l.map((c) => c.id === activeId
//         ? { ...c, lastReadSeq: Math.max(Number(c.lastReadSeq) || 0, maxSeq), unreadCount: Math.max(0, Number(c.lastSeq) - maxSeq) } : c)))
//       .catch(() => { readSent.current[activeId] = 0; });
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [activeMsgs, activeId, isOpen, vis, activeChat?.lastReadSeq]);

//   // ---------- tick status ----------
//   const statusOf = (m) => {
//     if (m.status) return m.status;
//     const read = Math.max(readSeq[activeId] || 0, activeChat?.otherLastReadSeq || 0);
//     if (m.seq && m.seq <= read) return "read";
//     if (activeChat?.type === "direct" ? isOnline(activeChat.otherId) : (activeChat?.members || []).some((x) => x.userId !== me && isOnline(x.userId)))
//       return "delivered";
//     return "sent";
//   };

//   // ---------- actions ----------
//   const openChat = (id) => {
//     setActiveId(id);
//     setThread(true);
//     setShowEmoji(false);
//     setShowMembersPopup(false);
//     setEditing(null);
//     setRenaming(null);
//     setDraft("");
//   };

//   const stopTyping = () => {
//     clearTimeout(myTypingTimer.current);
//     if (iAmTyping.current && activeId) emit("typing:stop", { conversationId: activeId });
//     iAmTyping.current = false;
//   };
//   const onDraft = (v) => {
//     setDraft(v);
//     if (!activeId || editing) return;
//     if (!iAmTyping.current && v) { iAmTyping.current = true; emit("typing:start", { conversationId: activeId }); }
//     clearTimeout(myTypingTimer.current);
//     myTypingTimer.current = setTimeout(stopTyping, 2000);
//   };

//   const postMessage = (cid, clientMsgId, body) =>
//     act.mutateAsync({ url: `/chats/conversations/${cid}/messages`, data: { clientMsgId, body } })
//       .then((res) => {
//         const m = normMsg(res.data);
//         upsertMsg(cid, m);
//         bumpConv(m, false);
//       })
//       .catch(() => upsertMsg(cid, { id: `tmp-${clientMsgId}`, clientMsgId, status: "failed" }));

//   const sendNew = (body) => {
//     const cid = activeId, clientMsgId = uuid();
//     upsertMsg(cid, {
//       id: `tmp-${clientMsgId}`, clientMsgId, conversationId: cid, senderId: me, type: "TEXT",
//       body, createdAt: new Date().toISOString(), status: "sending",
//     });
//     postMessage(cid, clientMsgId, body);
//   };

//   const handleSend = () => {
//     const t = draft.trim();
//     if (!t || !activeChat) return;
//     stopTyping();
//     setShowEmoji(false);
//     if (editing) {
//       const cid = activeId, id = editing.id;
//       patchApi.mutateAsync({ endpoint: `/chats/conversations/${cid}/messages`, id, data: { body: t } })
//         .then((res) => res?.data && upsertMsg(cid, normMsg(res.data)))
//         .catch(() => { });
//       setEditing(null);
//     } else sendNew(t);
//     setDraft("");
//   };

//   const retry = (m) => {
//     upsertMsg(activeId, { id: m.id, clientMsgId: m.clientMsgId, status: "sending" });
//     postMessage(activeId, m.clientMsgId, m.body);
//   };
//   const startEdit = (m) => { setEditing({ id: m.id }); setDraft(m.body || ""); };
//   const removeMsg = (m) => {
//     if (!window.confirm("Delete this message for everyone?")) return;
//     delApi.mutateAsync({ endpoint: `/chats/conversations/${activeId}/messages/${m.id}`, id: m.id })
//       .then(() => setMsgs((p) => ({ ...p, [activeId]: (p[activeId] || []).filter((x) => x.id !== m.id) })))
//       .catch(() => { });
//   };

//   const togglePin = () => {
//     const next = !activeChat.pinned;
//     patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, isPinned: next } : c)));
//     act.mutateAsync({ method: "patch", url: `/chats/conversations/${activeId}/pin`, data: { isPinned: next } })
//       .catch(() => qc.invalidateQueries({ queryKey: CONV_KEY }));
//   };
//   const toggleMute = () => {
//     const until = activeChat.muted ? null : new Date(Date.now() + 8 * 3600 * 1000).toISOString();
//     patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, mutedUntil: until } : c)));
//     act.mutateAsync({ method: "patch", url: `/chats/conversations/${activeId}/mute`, data: { mutedUntil: until } })
//       .catch(() => qc.invalidateQueries({ queryKey: CONV_KEY }));
//   };

//   const saveRename = () => {
//     const name = (renaming || "").trim();
//     if (name.length < 2 || name === activeChat.name) { setRenaming(null); return; }
//     patchApi.mutateAsync({ endpoint: "/chats/conversations", id: activeId, data: { name } })
//       .then(() => patchConvList((l) => l.map((c) => (c.id === activeId ? { ...c, name } : c))))
//       .catch(() => { });
//     setRenaming(null);
//   };

//   const removeMember = (userId, self = false) => {
//     if (!window.confirm(self ? "Leave this group?" : "Remove this member?")) return;
//     const cid = activeId;
//     delMember.mutateAsync({ endpoint: `/chats/groups/${cid}/members/${userId}`, id: userId })
//       .then((res) => {
//         if (self) {
//           patchConvList((l) => l.filter((c) => c.id !== cid));
//           setMembersByConv((p) => { const n = { ...p }; delete n[cid]; return n; });
//           setActiveId(null);
//           setThread(false);
//           setShowInfo(false);
//           setShowMembersPopup(false);
//         } else {
//           const updated = res?.members || res?.data?.members;
//           const next = Array.isArray(updated)
//             ? updated.filter((m) => !m.leftAt)
//             : (membersByConvRef.current[cid] || []).filter((m) => m.userId !== userId);
//           setMembersByConv((p) => ({ ...p, [cid]: next }));
//           patchConvList((l) => l.map((c) => (c.id === cid ? { ...c, memberCount: next.length } : c)));
//         }
//       })
//       .catch(() => { });
//   };

//   const changeRole = (userId, role) => {
//     const cid = activeId;
//     return patchApi.mutateAsync({ endpoint: `/chats/groups/${cid}/members/${userId}/role`, data: { role } })
//       .then(() => {
//         setMembersByConv((p) => ({
//           ...p,
//           [cid]: (p[cid] || []).map((m) => (m.userId === userId ? { ...m, role } : m)),
//         }));
//       })
//       .catch(() => { });
//   };

//   // ---------- new chat / add members ----------
//   const createChat = () => {
//     const { type, name, sel } = nc;
//     const fail = (what) => (e) => {
//       console.error(`[chat] ${what} failed:`, e?.response?.status, e?.response?.data || e);
//     };

//     if (type === "direct") {
//       if (!sel.length) return;
//       const uid = sel[0];
//       act.mutateAsync({ url: "/chats/conversations/direct", data: { participantId: uid } })
//         .then((res) => {
//           const c = res?.conversation || res?.data?.conversation || res?.data;
//           if (!c?.id) { console.error("[chat] unexpected direct response", res); qc.invalidateQueries({ queryKey: CONV_KEY }); setNc(null); return; }
//           setPeers((p) => ({ ...p, [c.id]: uid }));
//           patchConvList((l) => l.some((x) => x.id === c.id) ? l : [{
//             id: c.id, type: "DIRECT", name: null, avatarUrl: null, lastMessageAt: null, lastSeq: 0,
//             lastReadSeq: 0, unreadCount: 0, isPinned: false, mutedUntil: null, role: "MEMBER", otherUserId: uid,
//           }, ...l]);
//           qc.invalidateQueries({ queryKey: CONV_KEY });
//           setTab("All");
//           openChat(c.id);
//           setNc(null);
//         }).catch(fail("create direct"));
//     } else if (type === "group") {
//       if (name.trim().length < 2) {
//         notify({ type: "error", message: "Group name must be at least 2 characters" });
//         return;
//       }
//       groupCreate.mutateAsync({ body: { name: name.trim(), memberIds: sel } })
//         .then((res) => {
//           const g = res?.group || res?.data?.group || res?.data;
//           if (!g?.id) { console.error("[chat] unexpected group response", res); qc.invalidateQueries({ queryKey: CONV_KEY }); setNc(null); return; }
//           const initialMembers = Array.isArray(g.members) ? g.members.filter((m) => !m.leftAt) : null;
//           if (initialMembers) {
//             setMembersByConv((p) => ({ ...p, [g.id]: initialMembers }));
//           }
//           patchConvList((l) => l.some((x) => x.id === g.id) ? l : [{
//             id: g.id, type: "GROUP", name: g.name, avatarUrl: null, lastMessageAt: g.createdAt, lastSeq: 0,
//             lastReadSeq: 0, unreadCount: 0, isPinned: false, mutedUntil: null, role: "OWNER",
//             memberCount: initialMembers?.length ?? sel.length + 1,
//           }, ...l]);
//           setTab("All");
//           openChat(g.id);
//           setNc(null);
//         }).catch(fail("create group"));
//     } else if (type === "add") {
//       if (!sel.length) return;
//       const cid = activeId;
//       act.mutateAsync({ url: `/chats/groups/${cid}/members`, data: { memberIds: sel } })
//         .then((res) => {
//           const updated = res?.members || res?.data?.members;
//           if (Array.isArray(updated)) {
//             const active = updated.filter((m) => !m.leftAt);
//             setMembersByConv((p) => ({ ...p, [cid]: active }));
//             patchConvList((l) => l.map((c) => (c.id === cid ? { ...c, memberCount: active.length } : c)));
//           } else {
//             fetchGroupMembers(cid, true);
//           }
//           setNc(null);
//         })
//         .catch(fail("add members"));
//     }
//   };

//   // ---------- scroll ----------
//   const lastMsgId = activeMsgs.length ? activeMsgs[activeMsgs.length - 1].id : null;
//   useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); },
//     [activeId, lastMsgId, typing[activeId]?.length]);

//   // ---------- header subtitle ----------
//   const subtitle = () => {
//     if (!activeChat) return "";
//     const t = typing[activeChat.id];
//     if (t?.length) {
//       return <span className="text-[#3a47c9]">{activeChat.type === "direct" ? "typing" : `${userOf(t[0]).name.split(" ")[0]} is typing`} <Dots /></span>;
//     }
//     if (activeChat.type === "direct") {
//       if (isOnline(activeChat.otherId)) return <span className="text-[#14a37f]">Online</span>;
//       return lastSeen[activeChat.otherId] ? `Last seen ${listTime(lastSeen[activeChat.otherId])} ${fmtTime(lastSeen[activeChat.otherId])}` : "Offline";
//     }
//     if (activeChat.members?.length) {
//       return activeChat.members.map((m) => resolveMemberUser(m).name).join(", ");
//     }
//     if (activeChat.memberCount > 0) {
//       return `${activeChat.memberCount} ${activeChat.memberCount === 1 ? "member" : "members"}`;
//     }
//     return "Group";
//   };

//   const connecting = !connected && !convQ.isLoading;

//   if (!isOpen) return null;

//   const memberIdSet = new Set((activeChat?.members || []).map((m) => m.userId));
//   const pickerUsers = dir.filter((u) => u.id !== me && (nc?.type !== "add" || !memberIdSet.has(u.id)));
//   const canManage = activeChat?.role === "OWNER" || activeChat?.role === "ADMIN";

//   return (
//     <div className="fixed inset-0 z-[9999]">
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
//         .chat-section-override{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
//         .cs-noscroll{scrollbar-width:none;-ms-overflow-style:none}
//         .cs-noscroll::-webkit-scrollbar{display:none}
//         @keyframes cs-in{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
//         .cs-panel{animation:cs-in .22s ease-out}
//         .cs-hdr{container-type:inline-size}
//         .cs-btxt{display:none}
//         @container (min-width:560px){.cs-btxt{display:inline}}
//         .cs-msg:hover .cs-acts{opacity:1}
//         @media (prefers-reduced-motion:reduce){.cs-panel{animation:none}}
//       `}</style>

//       <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />

//       <div
//         className="cs-panel chat-section-override absolute right-0 top-0 flex flex-col bg-[#eef1f6] text-[#17202e] overflow-hidden shadow-2xl transition-[width] duration-300"
//         style={{ width: panelW, maxWidth: "100vw", height: "100dvh" }}
//       >
//         {/* top bar */}
//         <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-[#e3e8f0] shrink-0">
//           <div className="flex items-center gap-2.5">
//             <div className="w-8 h-8 rounded-xl bg-[#3a47c9] text-white flex items-center justify-center">
//               <MessageCircle size={17} />
//             </div>
//             <h1 className="text-[17px] font-bold">Messages</h1>
//             {connecting && (
//               <span className="text-[11px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Reconnecting…</span>
//             )}
//           </div>
//           <div className="flex items-center gap-1 text-slate-400">
//             {canHalf && (
//               <button
//                 title={full ? "Half screen" : "Full screen"}
//                 onClick={() => setFull((f) => !f)}
//                 className="p-2 rounded-lg hover:bg-slate-100 hover:text-slate-700"
//               >
//                 {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
//               </button>
//             )}
//             <button title="Close" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 hover:text-slate-700">
//               <X size={18} />
//             </button>
//           </div>
//         </div>

//         <div className="relative flex flex-1 min-h-0 w-full">
//           <ChatList
//             single={single}
//             thread={thread}
//             search={search}
//             setSearch={setSearch}
//             onOpenNewChat={() => setNc({ type: "direct", name: "", sel: [] })}
//             tab={tab}
//             setTab={setTab}
//             totalUnread={totalUnread}
//             isLoading={convQ.isLoading}
//             isError={convQ.isError}
//             onRetry={() => convQ.refetch()}
//             visible={visible}
//             activeId={activeId}
//             openChat={openChat}
//             directOnline={directOnline}
//             preview={preview}
//             shownUnread={shownUnread}
//           />

//           <ChatThread
//             single={single}
//             thread={thread}
//             setThread={setThread}
//             activeChat={activeChat}
//             directOnline={directOnline}
//             subtitle={subtitle}
//             onSubtitleClick={() => setShowMembersPopup(true)}
//             showInfo={showInfo}
//             setShowInfo={setShowInfo}
//             hasMore={!!hasMore[activeId]}
//             loadOlder={loadOlder}
//             loadingOlder={loadingOlder}
//             isLoading={msgQ.isLoading}
//             isError={msgQ.isError}
//             onRetry={() => msgQ.refetch()}
//             activeMsgs={activeMsgs}
//             me={me}
//             currentUser={currentUser}
//             userMap={userMap}
//             userOf={userOf}
//             startEdit={startEdit}
//             removeMsg={removeMsg}
//             retry={retry}
//             statusOf={statusOf}
//             typingUsers={activeChat ? typing[activeChat.id] : []}
//             bottomRef={bottomRef}
//             editing={editing}
//             onCancelEdit={() => { setEditing(null); setDraft(""); }}
//             showEmoji={showEmoji}
//             setShowEmoji={setShowEmoji}
//             draft={draft}
//             onDraft={onDraft}
//             onAddEmoji={(e) => setDraft((d) => d + e)}
//             handleSend={handleSend}
//           />

//           {showInfo && activeChat && (
//             <ChatInfoPanel
//               overlayInfo={overlayInfo}
//               onClose={() => setShowInfo(false)}
//               activeChat={activeChat}
//               membersLoading={!!loadingMembers[activeChat.id]}
//               resolveMemberUser={resolveMemberUser}
//               renaming={renaming}
//               setRenaming={setRenaming}
//               saveRename={saveRename}
//               canManage={canManage}
//               togglePin={togglePin}
//               toggleMute={toggleMute}
//               userMap={userMap}
//               onOpenAddMembers={() => setNc({ type: "add", name: "", sel: [] })}
//               me={me}
//               currentUser={currentUser}
//               userOf={userOf}
//               isOnline={isOnline}
//               changeRole={changeRole}
//               removeMember={removeMember}
//             />
//           )}
//         </div>

//         {showMembersPopup && activeChat?.type === "group" && (
//           <GroupMembersModal
//             activeChat={activeChat}
//             members={activeChat.members}
//             loading={!!loadingMembers[activeChat.id]}
//             me={me}
//             canManage={canManage}
//             resolveMemberUser={resolveMemberUser}
//             isOnline={isOnline}
//             onClose={() => setShowMembersPopup(false)}
//             onOpenAddMembers={() => setNc({ type: "add", name: "", sel: [] })}
//             changeRole={changeRole}
//             removeMember={removeMember}
//           />
//         )}

//         {nc && (
//           <NewChatModal
//             nc={nc}
//             setNc={setNc}
//             usersLoading={usersQ.isLoading}
//             pickerUsers={pickerUsers}
//             createChat={createChat}
//             isSubmitting={act.isPending || groupCreate.isPending}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default ChatSection;
