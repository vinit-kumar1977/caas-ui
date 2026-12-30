import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState,
} from "react";
import { io } from "socket.io-client";
import { notify } from "@/components/Notify";
import { resolveFileUrl } from "../chatHelpers";
import { CallEvents as E, ACTIVE_CALL_KEY, fmtDuration } from "./callEvents";
import { getCallSocketUrl, CALL_SOCKET_PATH, getAccessToken, fetchIceConfig } from "./callApi";
import useWebRTC, { mediaErrorMessage } from "./useWebRTC";
import { startRingtone, stopRingtone, playEndTone } from "./ringtone";
import IncomingCallModal from "./IncomingCallModal";
import CallScreen from "./CallScreen";

/** .env mein VITE_ENABLE_CALLS=false likhne se poora call feature band (kill switch). */
const CALLS_ENABLED = import.meta.env?.VITE_ENABLE_CALLS !== "false";
const FALLBACK_ICE = [{ urls: ["stun:stun.l.google.com:19302"] }];
const BUSY_PHASES = ["outgoing", "incoming", "connecting", "connected"];

// ------------------------------------------------------------------ state
const initialState = {
  phase: "idle", // idle | outgoing | incoming | connecting | connected | ended
  call: null, // { callId, conversationId, type, direction, peer:{id,name,avatar}, ringTimeoutMs }
  muted: false,
  cameraOff: false,
  peerMuted: false,
  peerCameraOff: false,
  connectedAt: null,
  reconnecting: false,
  endInfo: null, // { title, subtitle, tone }
};

function reducer(s, a) {
  switch (a.type) {
    case "OUTGOING": return { ...initialState, phase: "outgoing", call: a.call };
    case "INCOMING": return { ...initialState, phase: "incoming", call: a.call };
    case "SET_CALL_ID": return s.call ? { ...s, call: { ...s.call, callId: a.callId } } : s;
    case "CONNECTING": return { ...s, phase: "connecting" };
    case "CONNECTED":
      if (s.phase !== "connecting" && s.phase !== "connected") return s;
      return { ...s, phase: "connected", connectedAt: s.connectedAt ?? Date.now(), reconnecting: false };
    case "RECONNECTING": return s.phase === "connected" ? { ...s, reconnecting: a.value } : s;
    case "MEDIA_LOCAL": return a.kind === "audio" ? { ...s, muted: a.off } : { ...s, cameraOff: a.off };
    case "MEDIA_PEER": return a.kind === "audio" ? { ...s, peerMuted: a.off } : { ...s, peerCameraOff: a.off };
    case "ENDED": return { ...s, phase: "ended", endInfo: a.info, reconnecting: false };
    case "RESET": return initialState;
    default: return s;
  }
}

// ---------------------------------------------------------------- context
const CallContext = createContext({
  enabled: false,
  ready: false,
  inCall: false,
  phase: "idle",
  call: null,
  startCall: () => {},
});

/** ChatThread (ya koi bhi component) se: const { startCall, inCall } = useCall(); */
export const useCall = () => useContext(CallContext);

// --------------------------------------------------------------- provider
const CallProviderInner = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);

  // Socket events state change ke turant baad aate hain, isliye reducer ko synchronously mirror karte hain.
  const stateRef = useRef(initialState);
  const dispatchSync = useCallback((a) => {
    stateRef.current = reducer(stateRef.current, a);
    dispatch(a);
  }, []);

  const socketRef = useRef(null);
  const endTimerRef = useRef(null);
  const attemptRef = useRef({ cancelled: false });
  const restartingRef = useRef(false);
  const restartCountRef = useRef(0);
  const connStateRef = useRef(null);
  const osNotifRef = useRef(null);

  // ---------- socket helpers
  const ack = useCallback((event, payload, timeoutMs = 10000) => new Promise((resolve, reject) => {
    const s = socketRef.current;
    if (!s?.connected) {
      return reject(Object.assign(new Error("Not connected to the call service. Check your internet and try again."), { code: "NOT_CONNECTED" }));
    }
    const timer = setTimeout(
      () => reject(Object.assign(new Error("The server didn't respond. Please try again."), { code: "TIMEOUT" })),
      timeoutMs,
    );
    s.emit(event, payload, (res) => {
      clearTimeout(timer);
      if (res?.success) resolve(res.data);
      else reject(Object.assign(new Error(res?.message || "Call request failed"), { code: res?.code || "CALL_ERROR" }));
    });
    return undefined;
  }), []);

  const signal = useCallback((event, payload = {}) => {
    const callId = stateRef.current.call?.callId;
    if (!callId) return Promise.reject(new Error("No active call"));
    return ack(event, { callId, ...payload });
  }, [ack]);

  const { localStream, remoteStream, rtc } = useWebRTC({
    onSignal: (event, payload) => { signal(event, payload).catch(() => {}); },
    onConnectionState: (s) => connStateRef.current?.(s),
  });

  const loadIce = useCallback(async () => {
    try {
      const servers = await fetchIceConfig();
      return servers?.length ? servers : FALLBACK_ICE;
    } catch {
      return FALLBACK_ICE;
    }
  }, []);

  // ---------- teardown
  /** info = null -> seedha idle. info = {title, subtitle, tone} -> kuch der "ended" screen dikhao. */
  const finishCall = useCallback((info, showMs = 2200) => {
    clearTimeout(endTimerRef.current);
    stopRingtone();
    rtc.close();
    restartCountRef.current = 0;
    restartingRef.current = false;
    sessionStorage.removeItem(ACTIVE_CALL_KEY);
    osNotifRef.current?.close?.();
    osNotifRef.current = null;

    if (!info) {
      dispatchSync({ type: "RESET" });
      return;
    }
    playEndTone();
    dispatchSync({ type: "ENDED", info });
    endTimerRef.current = setTimeout(() => dispatchSync({ type: "RESET" }), showMs);
  }, [rtc, dispatchSync]);

  const failCall = useCallback(() => {
    const callId = stateRef.current.call?.callId;
    if (callId) ack(E.END, { callId }).catch(() => {});
    finishCall({ title: "Connection lost", subtitle: "Check your internet connection and try again.", tone: "error" }, 3000);
  }, [ack, finishCall]);

  const restartIce = useCallback(async () => {
    const { call } = stateRef.current;
    if (!call || call.direction !== "OUTGOING" || restartingRef.current) return; // sirf caller (offerer) restart karta hai
    restartingRef.current = true;
    try {
      const offer = await rtc.createOffer({ iceRestart: true });
      await signal(E.OFFER, { sdp: offer });
    } catch (e) {
      console.warn("[call] ICE restart failed:", e?.message);
    } finally {
      restartingRef.current = false;
    }
  }, [rtc, signal]);

  // WebRTC connection state -> UI
  connStateRef.current = (s) => {
    if (!stateRef.current.call) return;
    if (s === "connected") {
      restartCountRef.current = 0;
      dispatchSync({ type: "CONNECTED" });
    } else if (s === "disconnected") {
      dispatchSync({ type: "RECONNECTING", value: true });
    } else if (s === "failed") {
      if (restartCountRef.current >= 1) { failCall(); return; }
      restartCountRef.current += 1;
      if (stateRef.current.call.direction === "OUTGOING") restartIce();
      else setTimeout(() => { if (rtc.getConnectionState() !== "connected") failCall(); }, 10000); // caller ko restart ka mauka do
    }
  };

  // ---------- public actions
  const startCall = useCallback(async ({ conversationId, type, peer }) => {
    if (BUSY_PHASES.includes(stateRef.current.phase)) {
      notify({ type: "error", message: "You're already in a call." });
      return;
    }
    if (!socketRef.current?.connected) {
      notify({ type: "error", message: "Not connected to the call service yet. Please try again in a moment." });
      return;
    }
    clearTimeout(endTimerRef.current);
    const attempt = { cancelled: false };
    attemptRef.current = attempt;
    const peerInfo = { id: peer?.id, name: peer?.name || "Unknown", avatar: peer?.avatar || null };

    dispatchSync({
      type: "OUTGOING",
      call: { callId: null, conversationId, type, direction: "OUTGOING", peer: peerInfo },
    });

    try {
      await rtc.getLocalMedia(type); // permission prompt yahin aata hai
      if (attempt.cancelled) return;

      const data = await ack(E.INVITE, { conversationId, type });
      const callId = data?.call?.id;

      if (data?.outcome === "BUSY") {
        finishCall({ title: "User is busy", subtitle: `${peerInfo.name} is on another call.`, tone: "warn" }, 2800);
        return;
      }
      if (data?.outcome === "UNAVAILABLE") {
        finishCall({ title: "Not available", subtitle: `${peerInfo.name} is offline right now.`, tone: "warn" }, 2800);
        return;
      }

      dispatchSync({ type: "SET_CALL_ID", callId });
      sessionStorage.setItem(ACTIVE_CALL_KEY, callId);

      if (attempt.cancelled) { // invite ke beech mein user ne cancel kar diya tha
        ack(E.END, { callId }).catch(() => {});
        return;
      }
      startRingtone("outgoing");
    } catch (err) {
      if (attempt.cancelled) return;
      finishCall({ title: "Couldn't start the call", subtitle: mediaErrorMessage(err), tone: "error" }, 3500);
    }
  }, [ack, rtc, finishCall, dispatchSync]);

  const acceptCall = useCallback(async () => {
    const { phase, call } = stateRef.current;
    if (phase !== "incoming" || !call) return;
    stopRingtone();
    osNotifRef.current?.close?.();
    dispatchSync({ type: "CONNECTING" });

    try {
      // Pehle media + peer ready, phir accept — caller accept milte hi offer bhej deta hai.
      const [, iceServers] = await Promise.all([rtc.getLocalMedia(call.type), loadIce()]);
      rtc.createPeer(iceServers);
      await ack(E.ACCEPT, { callId: call.callId });
      sessionStorage.setItem(ACTIVE_CALL_KEY, call.callId);
    } catch (err) {
      if (stateRef.current.call?.callId !== call.callId || !BUSY_PHASES.includes(stateRef.current.phase)) return; // already cancelled/ended
      ack(E.REJECT, { callId: call.callId }).catch(() => {});
      finishCall({ title: "Couldn't answer the call", subtitle: mediaErrorMessage(err), tone: "error" }, 3500);
    }
  }, [ack, rtc, loadIce, finishCall, dispatchSync]);

  const rejectCall = useCallback(() => {
    const { phase, call } = stateRef.current;
    if (phase !== "incoming" || !call) return;
    ack(E.REJECT, { callId: call.callId }).catch(() => {});
    finishCall(null);
  }, [ack, finishCall]);

  /** Hang up / cancel — ringing mein backend khud cancel/reject samajh leta hai. */
  const endCall = useCallback(() => {
    const { call } = stateRef.current;
    attemptRef.current.cancelled = true;
    if (call?.callId) ack(E.END, { callId: call.callId }).catch(() => {});
    finishCall(null);
  }, [ack, finishCall]);

  const toggleMute = useCallback(() => {
    const off = !stateRef.current.muted;
    rtc.setTrackEnabled("audio", !off);
    dispatchSync({ type: "MEDIA_LOCAL", kind: "audio", off });
    signal(E.MEDIA_TOGGLE, { kind: "audio", enabled: !off }).catch(() => {});
  }, [rtc, signal, dispatchSync]);

  const toggleCamera = useCallback(() => {
    if (stateRef.current.call?.type !== "VIDEO") return;
    const off = !stateRef.current.cameraOff;
    rtc.setTrackEnabled("video", !off);
    dispatchSync({ type: "MEDIA_LOCAL", kind: "video", off });
    signal(E.MEDIA_TOGGLE, { kind: "video", enabled: !off }).catch(() => {});
  }, [rtc, signal, dispatchSync]);

  // ---------- socket lifecycle (app-level, chat panel band ho tab bhi connected)
  useEffect(() => {
    if (!getAccessToken()) return undefined; // logged-out state mein socket mat kholo

    const socket = io(getCallSocketUrl(), {
      path: CALL_SOCKET_PATH,
      auth: (cb) => cb({ token: getAccessToken() }), // reconnect pe fresh token
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelayMax: 8000,
    });
    socketRef.current = socket;
    let firstConnect = true;

    const cur = () => stateRef.current;
    const matches = (p) => !!cur().call && cur().call.callId === p?.callId;
    const peerName = () => cur().call?.peer?.name || "The other person";

    socket.on("connect", async () => {
      setReady(true);
      const { phase, call } = cur();
      if ((phase === "connecting" || phase === "connected") && call?.callId) {
        // socket reconnect hua, call chal rahi thi -> dobara attach
        try {
          await ack(E.REJOIN, { callId: call.callId });
          if (call.direction === "OUTGOING" && rtc.getConnectionState() !== "connected") restartIce();
        } catch (err) {
          if (err.code === "CALL_NOT_FOUND" || err.code === "INVALID_STATE") {
            finishCall({ title: "Call ended", subtitle: "The call was disconnected.", tone: "neutral" });
          }
        }
      } else if (firstConnect) {
        // Page reload se pehle is tab ki call atki reh gayi ho to band karo (media recover nahi hota).
        const stale = sessionStorage.getItem(ACTIVE_CALL_KEY);
        if (stale) {
          sessionStorage.removeItem(ACTIVE_CALL_KEY);
          socket.emit(E.END, { callId: stale }, () => {});
        }
      }
      firstConnect = false;
    });
    socket.on("disconnect", () => setReady(false));
    socket.on("connect_error", (err) => {
      setReady(false);
      console.warn("[call] socket error:", err?.data?.code || err?.message);
    });

    // ---- incoming
    socket.on(E.INCOMING, (p) => {
      if (BUSY_PHASES.includes(cur().phase)) return; // backend normally BUSY handle kar leta hai
      clearTimeout(endTimerRef.current);
      const caller = p.caller || {};
      const name = caller.name?.trim() || caller.username || "Unknown caller";
      dispatchSync({
        type: "INCOMING",
        call: {
          callId: p.callId,
          conversationId: p.conversationId,
          type: p.type,
          direction: "INCOMING",
          ringTimeoutMs: p.ringTimeoutMs,
          peer: { id: caller.id, name, avatar: resolveFileUrl(caller.profile) },
        },
      });
      startRingtone("incoming");

      if (document.visibilityState === "hidden" && "Notification" in window && Notification.permission === "granted") {
        try {
          const n = new Notification(`Incoming ${p.type === "VIDEO" ? "video" : "voice"} call`, { body: name, tag: p.callId });
          n.onclick = () => { window.focus(); n.close(); };
          osNotifRef.current = n;
        } catch { /* ignore */ }
      }
    });

    // ---- caller: callee ne accept kiya -> offer bhejo
    socket.on(E.ACCEPTED, async (p) => {
      if (!matches(p) || cur().phase !== "outgoing") return;
      stopRingtone();
      dispatchSync({ type: "CONNECTING" });
      try {
        rtc.createPeer(await loadIce());
        const offer = await rtc.createOffer();
        await signal(E.OFFER, { sdp: offer });
      } catch (err) {
        console.error("[call] offer failed:", err);
        failCall();
      }
    });

    // ---- WebRTC signaling
    socket.on(E.OFFER, async (p) => {
      if (!matches(p)) return;
      try {
        const answer = await rtc.handleOffer(p.sdp);
        await signal(E.ANSWER, { sdp: answer });
      } catch (err) {
        console.error("[call] answer failed:", err);
        failCall();
      }
    });
    socket.on(E.ANSWER, async (p) => {
      if (!matches(p)) return;
      try { await rtc.handleAnswer(p.sdp); } catch (err) { console.error("[call] bad answer:", err); }
    });
    socket.on(E.ICE_CANDIDATE, (p) => { if (matches(p)) rtc.addIce(p.candidate); });
    socket.on(E.MEDIA_TOGGLE, (p) => {
      if (matches(p)) dispatchSync({ type: "MEDIA_PEER", kind: p.kind, off: !p.enabled });
    });
    socket.on(E.PEER_RECONNECTED, (p) => {
      if (matches(p) && rtc.getConnectionState() !== "connected") restartIce();
    });

    // ---- call finish events
    socket.on(E.REJECTED, (p) => {
      if (matches(p)) finishCall({ title: "Call declined", subtitle: `${peerName()} declined your call.`, tone: "warn" }, 2500);
    });
    socket.on(E.CANCELLED, (p) => {
      if (matches(p)) finishCall({ title: "Missed call", subtitle: `${peerName()} cancelled the call.`, tone: "warn" }, 2500);
    });
    socket.on(E.MISSED, (p) => {
      if (!matches(p)) return;
      const outgoing = cur().call.direction === "OUTGOING";
      finishCall(
        outgoing
          ? { title: "No answer", subtitle: `${peerName()} didn't pick up.`, tone: "warn" }
          : { title: "Missed call", subtitle: `You missed a call from ${peerName()}.`, tone: "warn" },
        2800,
      );
    });
    socket.on(E.ANSWERED_ELSEWHERE, (p) => {
      if (matches(p) && cur().phase === "incoming") finishCall(null); // dusre device pe uth gaya
    });
    socket.on(E.ENDED, (p) => {
      if (!matches(p)) return; // local hangup pehle hi handle ho chuka
      const { phase } = cur();
      if (phase === "connecting" || phase === "connected") {
        const lost = p.reason === "DISCONNECTED";
        finishCall({
          title: lost ? "Connection lost" : "Call ended",
          subtitle: lost ? `${peerName()} lost connection.` : `Duration ${fmtDuration(p.durationSeconds || 0)}`,
          tone: lost ? "error" : "neutral",
        });
      } else {
        finishCall(null);
      }
    });

    // Tab band / reload -> call turant end (warna backend 15s grace wait karta hai)
    const onPageHide = () => {
      const { call, phase } = cur();
      if (call?.callId && BUSY_PHASES.includes(phase)) socket.emit(E.END, { callId: call.callId });
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.removeEventListener("pagehide", onPageHide);
      clearTimeout(endTimerRef.current);
      stopRingtone();
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
    // Sab dependencies stable hain (refs / useCallback([])) — socket sirf ek baar banta hai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => ({
    enabled: true,
    ready,
    phase: state.phase,
    inCall: state.phase !== "idle",
    call: state.call,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleCamera,
  }), [ready, state.phase, state.call, startCall, acceptCall, rejectCall, endCall, toggleMute, toggleCamera]);

  return (
    <CallContext.Provider value={value}>
      {children}
      <IncomingCallModal
        phase={state.phase}
        call={state.call}
        onAccept={acceptCall}
        onReject={rejectCall}
      />
      <CallScreen
        {...state}
        localStream={localStream}
        remoteStream={remoteStream}
        onEnd={endCall}
        onToggleMute={toggleMute}
        onToggleCamera={toggleCamera}
      />
    </CallContext.Provider>
  );
};

export const CallProvider = ({ children }) =>
  CALLS_ENABLED ? <CallProviderInner>{children}</CallProviderInner> : <>{children}</>;

export default CallProvider;