// Event names — backend (sockets/events/call.events.ts) ke saath 1:1 same.
export const CallEvents = {
  // client -> server
  INVITE: "call:invite",
  ACCEPT: "call:accept",
  REJECT: "call:reject",
  CANCEL: "call:cancel",
  END: "call:end",
  REJOIN: "call:rejoin",
  OFFER: "call:offer",
  ANSWER: "call:answer",
  ICE_CANDIDATE: "call:ice-candidate",
  MEDIA_TOGGLE: "call:media-toggle",

  // server -> client
  INCOMING: "call:incoming",
  ACCEPTED: "call:accepted",
  ANSWERED_ELSEWHERE: "call:answered-elsewhere",
  REJECTED: "call:rejected",
  CANCELLED: "call:cancelled",
  MISSED: "call:missed",
  ENDED: "call:ended",
  PEER_RECONNECTED: "call:peer-reconnected",
};

export const CallType = { AUDIO: "AUDIO", VIDEO: "VIDEO" };

// Is tab ki running call ka id (reload ke baad stale call band karne ke kaam aata hai).
export const ACTIVE_CALL_KEY = "chat:activeCallId";

const pad = (n) => String(n).padStart(2, "0");

export const fmtDuration = (sec = 0) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
};