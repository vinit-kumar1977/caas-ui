import api from "@/services/api";
import { AUTH_BASE_URL } from "@/lib/utils";
import { getAccessToken } from "@/lib/tokenManager";

export { getAccessToken };
export const CALL_SOCKET_PATH = "/socket.io";
export const getCallSocketUrl = () => `${(AUTH_BASE_URL() || "").replace(/\/+$/, "")}/chat`;

export const fetchIceConfig = async () => {
  const { data } = await api.get("/chats/calls/ice-config");
  return data?.iceServers ?? [];
};

export const fetchActiveCall = async () => {
  const { data } = await api.get("/chats/calls/active");
  return data?.call ?? null;
};

export const fetchCallHistory = async (params) => {
  const { data } = await api.get("/chats/calls", { params });
  return data?.calls ?? [];
};

export const fetchConversationCalls = async (conversationId, params) => {
  const { data } = await api.get(`/chats/calls/conversation/${conversationId}`, { params });
  return data?.calls ?? [];
};