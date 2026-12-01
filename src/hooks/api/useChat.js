
import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { io } from "socket.io-client";
import api from "@/services/api";
import { notify } from "@/components/Notify";
import { AUTH_BASE_URL } from "@/lib/utils";
import { getAccessToken } from "@/lib/tokenManager";
import { getCurrentUser } from "@/lib/getCurrentUser";

export const CONV_MODULE = "chats/conversations";
export const CONV_KEY = [CONV_MODULE, {}];
export const msgModule = (conversationId) => `${CONV_MODULE}/${conversationId}/messages`;

export const USERS_ENDPOINT = "users";

const SOCKET_PATH = "/socket.io";
const getSocketOrigin = () => (AUTH_BASE_URL() || "").replace(/\/+$/, "");

export const getMyIdFromToken = () => getCurrentUser()?.id || null;

export const getChatError = (error, fallback = "Something went wrong") => {
  const d = error?.response?.data;
  const details = d?.error?.details || d?.errors?.details || d?.details;
  if (Array.isArray(details) && details[0]?.message) return String(details[0].message);
  return d?.errors?.message || d?.error?.message || d?.message || error?.message || fallback;
};

export const useChatAction = ({ silentError = false } = {}) =>
  useMutation({
    mutationFn: async ({ method = "post", url, data }) => {
      const res = await api.request({ method, url, data });
      return res.data;
    },
    onError: (error) => {
      if (!silentError) notify({ type: "error", message: getChatError(error) });
    },
  });


const EVENTS = [
  "message:new",
  "message:updated",
  "message:deleted",
  "receipt:read",
  "presence:online",
  "presence:offline",
  "presence:snapshot",
  "typing:started",
  "typing:stopped",
  "notification:new",
];

/**
 * @param enabled          socket sirf tab connect hoga jab true
 * @param conversationIds  in sab rooms me `conversation:join` hoga (warna message:new nahi aayega)
 * @param handlers         { "message:new": fn, ... }  (latest ref use hota hai, reconnect nahi hota)
 */
export const useChatSocket = ({ enabled, conversationIds = [], handlers = {} }) => {
  const [connected, setConnected] = useState(false);
  const sockRef = useRef(null);
  const joined = useRef(new Set());
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!enabled || !getAccessToken()) return undefined;

    const socket = io(`${getSocketOrigin()}/chat`, {
      path: SOCKET_PATH,
      auth: (cb) => cb({ token: getAccessToken() }),
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelayMax: 8000,
    });
    sockRef.current = socket;

    socket.on("connect", () => {
      joined.current.clear();
      setConnected(true);
      handlersRef.current.connect?.();
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (e) => console.warn("[chat] socket:", e.message, e.data?.code || ""));
    EVENTS.forEach((ev) => socket.on(ev, (payload) => handlersRef.current[ev]?.(payload)));

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      sockRef.current = null;
      joined.current.clear();
      setConnected(false);
    };
  }, [enabled]);

  const idsKey = conversationIds.join(",");
  useEffect(() => {
    if (!connected || !sockRef.current) return;
    conversationIds.forEach((id) => {
      if (joined.current.has(id)) return;
      joined.current.add(id);
      sockRef.current.emit("conversation:join", { conversationId: id }, (ack) => {
        if (ack && ack.success === false) joined.current.delete(id);
      });
    });
  }, [connected, idsKey]);

  const emit = useCallback((event, payload) => {
    sockRef.current?.emit(event, payload);
  }, []);

  return { connected, emit };
};