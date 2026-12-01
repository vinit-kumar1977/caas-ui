import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Loader2 } from "lucide-react";
import { initials, GC } from "../chatHelpers";
import { fmtDuration } from "./callEvents";

/** Call UI ke keyframes (IncomingCallModal bhi isi ko use karta hai). */
export const CALL_CSS = `
  .cc-root{font-family:'Plus Jakarta Sans',system-ui,sans-serif}
  @keyframes cc-ring{0%{transform:scale(.92);opacity:.55}100%{transform:scale(1.85);opacity:0}}
  @keyframes cc-in{from{transform:translateY(-14px);opacity:0}to{transform:none;opacity:1}}
  @keyframes cc-shrink{from{transform:scaleX(1)}to{transform:scaleX(0)}}
  .cc-ring{position:absolute;inset:0;border-radius:9999px;border:2px solid rgba(255,255,255,.35);animation:cc-ring 2s ease-out infinite}
  .cc-ring-2{animation-delay:1s}
  .cc-in{animation:cc-in .22s ease-out}
  @media (prefers-reduced-motion:reduce){.cc-ring,.cc-in{animation:none}}
`;

export const CallAvatar = ({ name = "?", src, size = 96, pulse = false }) => {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  const color = GC[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % GC.length];

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {pulse && (<><span className="cc-ring" /><span className="cc-ring cc-ring-2" /></>)}
      {src && !broken ? (
        <img
          src={src}
          alt={name}
          onError={() => setBroken(true)}
          className="relative w-full h-full rounded-full object-cover ring-2 ring-white/20"
        />
      ) : (
        <div
          className="relative w-full h-full rounded-full flex items-center justify-center font-bold text-white ring-2 ring-white/20"
          style={{ background: color, fontSize: size * 0.36 }}
        >
          {initials(name)}
        </div>
      )}
    </div>
  );
};

const useElapsed = (since) => {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!since) { setSec(0); return undefined; }
    const tick = () => setSec((Date.now() - since) / 1000);
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [since]);
  return sec;
};

const attach = (stream) => (el) => {
  if (el && el.srcObject !== stream) el.srcObject = stream;
};

const CtrlButton = ({ label, onClick, active = false, danger = false, wide = false, children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active || undefined}
    onClick={onClick}
    className={[
      "h-14 rounded-full flex items-center justify-center transition-colors",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1020]",
      wide ? "px-7" : "w-14",
      danger
        ? "bg-red-500 hover:bg-red-600 text-white"
        : active
          ? "bg-white text-slate-900 hover:bg-white/90"
          : "bg-white/12 hover:bg-white/20 text-white",
    ].join(" ")}
    style={!danger && !active ? { background: "rgba(255,255,255,.12)" } : undefined}
  >
    {children}
  </button>
);

const TONE = { neutral: "text-white", warn: "text-amber-300", error: "text-red-300" };

const CallScreen = ({
  phase, call, muted, cameraOff, peerMuted, peerCameraOff,
  connectedAt, reconnecting, endInfo, localStream, remoteStream,
  onEnd, onToggleMute, onToggleCamera,
}) => {
  const elapsed = useElapsed(connectedAt);
  const show = call && ["outgoing", "connecting", "connected", "ended"].includes(phase);
  if (!show) return null;

  const isVideo = call.type === "VIDEO";
  const ended = phase === "ended";
  const connected = phase === "connected";
  const peerName = call.peer?.name || "Unknown";
  const showRemoteVideo = isVideo && connected && !peerCameraOff;
  const localMode = isVideo && localStream ? (connected ? "pip" : "bg") : null;

  let status;
  if (ended) status = endInfo?.subtitle || "";
  else if (phase === "outgoing") status = call.callId ? "Ringing…" : "Calling…";
  else if (phase === "connecting") status = "Connecting…";
  else if (reconnecting) status = "Reconnecting…";
  else status = fmtDuration(elapsed);

  return createPortal(
    <div
      role="dialog"
      aria-label={`${isVideo ? "Video" : "Voice"} call with ${peerName}`}
      className="cc-root cc-in fixed inset-0 z-[10000] flex flex-col text-white overflow-hidden bg-[#0b1020]"
      style={{ backgroundImage: "radial-gradient(900px 520px at 50% 28%, rgba(58,71,201,.30), transparent 70%)" }}
    >
      <style>{CALL_CSS}</style>

      {/* Remote audio (voice call) */}
      {!isVideo && <audio autoPlay ref={attach(remoteStream)} />}

      {/* Remote video */}
      {isVideo && (
        <video
          autoPlay
          playsInline
          ref={attach(remoteStream)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${showRemoteVideo ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {/* Local video: connect hone tak dimmed background, uske baad PiP */}
      {localMode && !cameraOff && (
        <video
          autoPlay
          playsInline
          muted
          ref={attach(localStream)}
          className={
            localMode === "pip"
              ? "absolute z-20 right-4 bottom-32 w-[104px] h-[148px] sm:w-[152px] sm:h-[212px] rounded-2xl object-cover -scale-x-100 ring-1 ring-white/25 shadow-2xl bg-slate-800"
              : "absolute inset-0 w-full h-full object-cover -scale-x-100 opacity-30"
          }
        />
      )}
      {localMode === "pip" && cameraOff && (
        <div className="absolute z-20 right-4 bottom-32 w-[104px] h-[148px] sm:w-[152px] sm:h-[212px] rounded-2xl bg-slate-800/90 ring-1 ring-white/20 flex flex-col items-center justify-center gap-1.5 text-white/70">
          <VideoOff size={20} />
          <span className="text-[11px]">Camera off</span>
        </div>
      )}

      {/* video ke upar text padhne ke liye gradients */}
      {showRemoteVideo && (
        <>
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
        </>
      )}

      {/* top bar */}
      <header className="relative z-10 flex items-start justify-between gap-3 px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))]">
        {showRemoteVideo ? (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-[15px] truncate">{peerName}</h2>
              {peerMuted && (
                <span className="flex items-center gap-1 text-[11px] bg-black/40 px-2 py-0.5 rounded-full shrink-0">
                  <MicOff size={11} /> Muted
                </span>
              )}
            </div>
            <p className="text-[12px] text-white/75 tabular-nums">{status}</p>
          </div>
        ) : <span />}

        {reconnecting && connected && (
          <span className="flex items-center gap-1.5 text-[12px] font-semibold bg-amber-500/90 text-slate-900 px-3 py-1 rounded-full">
            <Loader2 size={13} className="animate-spin" /> Reconnecting…
          </span>
        )}
      </header>

      {/* center stage */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
        {!showRemoteVideo && (
          <>
            <CallAvatar name={peerName} src={call.peer?.avatar} size={132} pulse={!ended && !connected} />
            <div className="min-w-0 max-w-full">
              <div className="flex items-center justify-center gap-2">
                <h2 className={`text-[24px] font-bold truncate ${ended ? TONE[endInfo?.tone || "neutral"] : ""}`}>
                  {ended ? endInfo?.title || "Call ended" : peerName}
                </h2>
                {!ended && peerMuted && (
                  <span className="flex items-center gap-1 text-[11px] bg-white/10 px-2 py-0.5 rounded-full shrink-0">
                    <MicOff size={11} /> Muted
                  </span>
                )}
              </div>
              {ended && <p className="text-[14px] text-white/70 mt-1">{peerName}</p>}
              <p className="text-[14px] text-white/70 mt-1 tabular-nums" aria-live="polite">
                {ended ? status : (
                  <>
                    {status}
                    {connected && isVideo && peerCameraOff && <span className="block text-[12px] text-white/50 mt-1">Camera is off</span>}
                  </>
                )}
              </p>
            </div>
          </>
        )}
      </div>

      {/* controls */}
      {!ended && (
        <div className="relative z-20 flex items-center justify-center gap-4 sm:gap-5 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          <CtrlButton label={muted ? "Unmute microphone" : "Mute microphone"} active={muted} onClick={onToggleMute}>
            {muted ? <MicOff size={22} /> : <Mic size={22} />}
          </CtrlButton>
          {isVideo && (
            <CtrlButton label={cameraOff ? "Turn camera on" : "Turn camera off"} active={cameraOff} onClick={onToggleCamera}>
              {cameraOff ? <VideoOff size={22} /> : <VideoIcon size={22} />}
            </CtrlButton>
          )}
          <CtrlButton
            label={phase === "outgoing" ? "Cancel call" : "End call"}
            danger
            wide
            onClick={onEnd}
          >
            <PhoneOff size={22} />
          </CtrlButton>
        </div>
      )}
    </div>,
    document.body,
  );
};

export default CallScreen;