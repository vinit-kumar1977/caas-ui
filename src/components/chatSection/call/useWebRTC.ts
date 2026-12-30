import { useEffect, useRef, useState } from "react";
import { CallEvents } from "./callEvents";

const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 }, facingMode: "user" };

/** getUserMedia / server errors -> user ko samajh aane wala message. */
export const mediaErrorMessage = (err) => {
  if (err?.code && err?.message) return err.message; // backend ack error (already readable)
  switch (err?.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Microphone or camera access is blocked. Allow it from the address bar and try again.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "No microphone or camera was found on this device.";
    case "NotReadableError":
    case "TrackStartError":
      return "Your microphone or camera is being used by another app.";
    case "OverconstrainedError":
      return "Your camera doesn't support the requested quality.";
    default:
      return err?.message || "Something went wrong. Please try again.";
  }
};

/**
 * Pure WebRTC layer — socket ke baare mein kuch nahi jaanta.
 * Signaling bahar ke `onSignal(event, payload)` se hoti hai.
 * `rtc` object stable hai (har render pe same), isliye useEffect deps mein safe.
 */
export default function useWebRTC({ onSignal, onConnectionState } = {}) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const cb = useRef({});
  cb.current = { onSignal, onConnectionState };

  const store = useRef({ pc: null, local: null, pendingIce: [] });
  const rtcRef = useRef(null);

  if (!rtcRef.current) {
    const s = store.current;

    const stopLocal = () => {
      s.local?.getTracks().forEach((t) => t.stop());
      s.local = null;
      setLocalStream(null);
    };

    const closePeer = () => {
      const pc = s.pc;
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        try { pc.close(); } catch { /* already closed */ }
      }
      s.pc = null;
      s.pendingIce = [];
      setRemoteStream(null);
    };

    // Remote description set hone ke baad queue ke candidates apply karo.
    const flushIce = async () => {
      const pc = s.pc;
      if (!pc) return;
      const queue = s.pendingIce;
      s.pendingIce = [];
      for (const c of queue) {
        try { await pc.addIceCandidate(c); } catch { /* stale candidate */ }
      }
    };

    rtcRef.current = {
      async getLocalMedia(type) {
        if (!navigator.mediaDevices?.getUserMedia) {
          const e = new Error(
            window.isSecureContext
              ? "Your browser doesn't support calls."
              : "Calls need a secure (HTTPS) connection.",
          );
          e.name = "NotSupportedError";
          throw e;
        }
        stopLocal();
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: AUDIO,
          video: type === "VIDEO" ? VIDEO : false,
        });
        s.local = stream;
        setLocalStream(stream);
        return stream;
      },

      createPeer(iceServers) {
        closePeer();
        const pc = new RTCPeerConnection({ iceServers, bundlePolicy: "max-bundle" });
        s.pc = pc;

        s.local?.getTracks().forEach((t) => pc.addTrack(t, s.local));

        pc.ontrack = (e) => {
          const stream = e.streams?.[0] || new MediaStream([e.track]);
          setRemoteStream(stream);
        };
        pc.onicecandidate = (e) => {
          if (e.candidate) cb.current.onSignal?.(CallEvents.ICE_CANDIDATE, { candidate: e.candidate.toJSON() });
        };
        pc.onconnectionstatechange = () => cb.current.onConnectionState?.(pc.connectionState);
        return pc;
      },

      async createOffer({ iceRestart = false } = {}) {
        const pc = s.pc;
        if (!pc) throw new Error("Peer connection is not ready");
        const offer = await pc.createOffer({ iceRestart });
        await pc.setLocalDescription(offer);
        return { type: offer.type, sdp: offer.sdp };
      },

      async handleOffer(offer) {
        const pc = s.pc;
        if (!pc) throw new Error("Peer connection is not ready");
        await pc.setRemoteDescription(offer);
        await flushIce();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        return { type: answer.type, sdp: answer.sdp };
      },

      async handleAnswer(answer) {
        const pc = s.pc;
        if (!pc) return;
        await pc.setRemoteDescription(answer);
        await flushIce();
      },

      async addIce(candidate) {
        if (!candidate) return;
        const pc = s.pc;
        if (!pc || !pc.remoteDescription) {
          s.pendingIce.push(candidate); // remote description se pehle aaya -> queue
          return;
        }
        try { await pc.addIceCandidate(candidate); } catch { /* ignore */ }
      },

      /** kind: "audio" | "video". Track stop nahi hota, sirf enable/disable (fast toggle). */
      setTrackEnabled(kind, enabled) {
        const tracks = kind === "audio" ? s.local?.getAudioTracks() : s.local?.getVideoTracks();
        tracks?.forEach((t) => { t.enabled = enabled; });
        return !!tracks?.length;
      },

      getConnectionState: () => s.pc?.connectionState ?? "new",

      close() {
        closePeer();
        stopLocal();
      },
    };
  }

  useEffect(() => () => rtcRef.current?.close(), []);

  return { localStream, remoteStream, rtc: rtcRef.current };
}