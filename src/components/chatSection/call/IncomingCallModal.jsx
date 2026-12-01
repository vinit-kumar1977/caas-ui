import React from "react";
import { createPortal } from "react-dom";
import { Phone, PhoneOff, Video } from "lucide-react";
import { CallAvatar, CALL_CSS } from "./CallScreen";

/** Incoming call ka floating card — chat panel (z-9999) ke upar, bina page block kiye. */
const IncomingCallModal = ({ phase, call, onAccept, onReject }) => {
  if (phase !== "incoming" || !call) return null;

  const isVideo = call.type === "VIDEO";
  const name = call.peer?.name || "Unknown caller";

  return createPortal(
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label={`Incoming ${isVideo ? "video" : "voice"} call from ${name}`}
      className="cc-root cc-in fixed z-[10001] top-4 right-4 left-4 sm:left-auto sm:w-[360px] overflow-hidden rounded-2xl bg-[#12172b] text-white shadow-2xl ring-1 ring-white/10"
    >
      <style>{CALL_CSS}</style>

      <div className="flex items-center gap-3.5 p-4">
        <CallAvatar name={name} src={call.peer?.avatar} size={52} pulse />
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[15px] truncate">{name}</h3>
          <p className="flex items-center gap-1.5 text-[12.5px] text-white/65">
            {isVideo ? <Video size={13} /> : <Phone size={13} />}
            Incoming {isVideo ? "video" : "voice"} call
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 px-4 pb-4">
        <button
          type="button"
          onClick={onReject}
          className="h-11 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold bg-red-500/15 text-red-300 hover:bg-red-500/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <PhoneOff size={16} /> Decline
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="h-11 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        >
          {isVideo ? <Video size={16} /> : <Phone size={16} />} Accept
        </button>
      </div>

      {/* ring timeout countdown */}
      <div className="h-[3px] bg-white/10">
        <div
          key={call.callId}
          className="h-full origin-left bg-[#6b78ff]"
          style={{ animation: `cc-shrink ${call.ringTimeoutMs || 45000}ms linear forwards` }}
        />
      </div>
    </div>,
    document.body,
  );
};

export default IncomingCallModal;