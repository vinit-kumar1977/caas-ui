import React, { useRef, useState, useEffect } from "react";
import EmojiPicker, { EmojiStyle, Theme } from "emoji-picker-react";
import {
  Phone, Video, Paperclip, Smile, Send, Check, X, Info, Users, Lock,
  ChevronLeft, Pencil, Trash2, AlertCircle, FileText, Download, Film, Music,
} from "lucide-react";
import {
  PRI, dayLabel, fmtTime, typeLabel,
  CHAT_FILE_ACCEPT, fmtBytes, getAttachmentKind,
} from "./chatHelpers";
import { Av, Dots, Pic, Tick } from "./ChatPrimitives";
import { useCall } from "./call/CallProvider";

const ChatThread = ({
  single,
  thread,
  setThread,
  activeChat,
  directOnline,
  subtitle,
  onSubtitleClick,
  showInfo,
  setShowInfo,
  hasMore,
  loadOlder,
  loadingOlder,
  isLoading,
  isError,
  onRetry,
  activeMsgs,
  me,
  currentUser,
  userMap,
  userOf,
  startEdit,
  removeMsg,
  retry,
  statusOf,
  typingUsers,
  bottomRef,
  editing,
  onCancelEdit,
  showEmoji,
  setShowEmoji,
  draft,
  onDraft,
  onAddEmoji,
  files = [],
  onPickFiles,
  onRemoveFile,
  handleSend,
}) => {
  const fileInputRef = useRef(null);
  const emojiWrapRef = useRef(null);
  const emojiBtnRef = useRef(null);
  const [previewImg, setPreviewImg] = useState(null); // { url, fileName }

  // ---------- voice / video call ----------
  const { enabled: callsEnabled, ready: callsReady, inCall, startCall } = useCall();
  const isDirect = activeChat?.type === "direct";
  const canCall = callsEnabled && callsReady && !inCall && isDirect && !!activeChat?.otherId;
  const callTitle = (label) => {
    if (!callsEnabled) return `${label} unavailable`;
    if (!isDirect) return `${label} is available in private chats only`;
    if (inCall) return "You're already in a call";
    if (!callsReady) return "Connecting to call service…";
    return label;
  };
  const placeCall = (type) => {
    if (!canCall) return;
    startCall({
      conversationId: activeChat.id,
      type,
      peer: { ...userOf(activeChat.otherId), name: activeChat.name },
    });
  };

  useEffect(() => {
    if (!showEmoji) return;
    const handleClickOutside = (e) => {
      if (
        emojiWrapRef.current &&
        !emojiWrapRef.current.contains(e.target) &&
        emojiBtnRef.current &&
        !emojiBtnRef.current.contains(e.target)
      ) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showEmoji, setShowEmoji]);

  const canSend = editing ? !!draft.trim() : !!draft.trim() || files.length > 0;

  return (
    <main className={`${single && !thread ? "hidden" : "flex"} flex-1 min-w-0 flex-col`}>
      {!activeChat && <div className="m-auto text-[13px] text-slate-400">Select a chat to start messaging</div>}

      {activeChat && (
        <>
          {/* thread header */}
          <div className="cs-hdr h-16 px-3 sm:px-5 bg-white border-b border-[#e3e8f0] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {single && (
                <button title="Back" onClick={() => setThread(false)} className="p-1.5 -ml-1 text-slate-500 hover:text-[#3a47c9]">
                  <ChevronLeft size={22} />
                </button>
              )}
              <Av item={activeChat} online={directOnline(activeChat)} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-[14px] truncate min-w-0">{activeChat.name}</h2>
                  <span className="text-[10px] font-semibold text-[#3a47c9] bg-[#e8eafc] px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                    {activeChat.type === "direct" ? <Lock size={9} /> : <Users size={9} />}
                    <span className="cs-btxt">{typeLabel[activeChat.type]}</span>
                  </span>
                </div>
                {activeChat.type === "group" ? (
                  <button
                    type="button"
                    onClick={onSubtitleClick}
                    title="View group members"
                    className="block max-w-full text-left text-[12px] text-slate-500 hover:text-[#3a47c9] truncate transition-colors cursor-pointer"
                  >
                    {subtitle()}
                  </button>
                ) : (
                  <p className="text-[12px] text-slate-500 truncate">{subtitle()}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0 text-slate-500">
              <button
                title={callTitle("Voice call")}
                disabled={!canCall}
                onClick={() => placeCall("AUDIO")}
                className="p-2 rounded-lg hover:bg-[#e8eafc] hover:text-[#3a47c9] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inherit"
              >
                <Phone size={17} />
              </button>
              <button
                title={callTitle("Video call")}
                disabled={!canCall}
                onClick={() => placeCall("VIDEO")}
                className="p-2 rounded-lg hover:bg-[#e8eafc] hover:text-[#3a47c9] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inherit"
              >
                <Video size={18} />
              </button>
              <button
                title="Details"
                onClick={() => setShowInfo((s) => !s)}
                className={`p-2 rounded-lg hover:bg-[#e8eafc] hover:text-[#3a47c9] ${showInfo ? "bg-[#e8eafc] text-[#3a47c9]" : ""}`}
              >
                <Info size={17} />
              </button>
            </div>
          </div>

          {/* message list */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden cs-noscroll px-3 sm:px-5 py-4 flex flex-col gap-1.5">
            {hasMore && (
              <button
                onClick={loadOlder}
                disabled={loadingOlder}
                className="self-center text-[11px] font-semibold text-[#3a47c9] bg-white border border-[#e3e8f0] px-3 py-1 rounded-full my-1 disabled:opacity-50"
              >
                {loadingOlder ? "Loading…" : "Load older messages"}
              </button>
            )}
            {isLoading && activeMsgs.length === 0 && <p className="m-auto text-[13px] text-slate-400">Loading messages…</p>}
            {isError && activeMsgs.length === 0 && (
              <p className="m-auto text-[13px] text-slate-500">
                Couldn’t load messages.{" "}
                <button onClick={onRetry} className="text-[#3a47c9] font-semibold">Retry</button>
              </p>
            )}
            {!isLoading && !isError && activeMsgs.length === 0 && (
              <p className="m-auto text-[13px] text-slate-400">No messages yet. Say hello 👋</p>
            )}

            {activeMsgs.map((m, i) => {
              const prev = activeMsgs[i - 1];
              const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
              const dayPill = newDay && (
                <div key={`d-${m.id}`} className="self-center text-[11px] text-slate-500 bg-white border border-[#e3e8f0] px-3 py-0.5 rounded-full my-1">
                  {dayLabel(m.createdAt)}
                </div>
              );
              if (m.type === "SYSTEM") {
                return (
                  <React.Fragment key={m.id}>
                    {dayPill}
                    <div className="self-center text-[11px] text-slate-500 bg-white border border-[#e3e8f0] px-3 py-1 rounded-full my-1">
                      {m.body} · {fmtTime(m.createdAt)}
                    </div>
                  </React.Fragment>
                );
              }

              const mine = m.senderId === me;
              const s = mine
                ? { name: currentUser?.name || "You", avatar: currentUser?.avatar || userMap[me]?.avatar }
                : userOf(m.senderId);
              const first = newDay || prev.senderId !== m.senderId || prev.type === "SYSTEM";
              const pending = m.id.startsWith("tmp-");
              const atts = m.attachments || [];

              return (
                <React.Fragment key={m.id}>
                  {dayPill}
                  <div className={`cs-msg flex gap-2 max-w-[88%] sm:max-w-[78%] ${mine ? "self-end flex-row-reverse" : ""} ${first ? "mt-2" : ""}`}>
                    <div className="w-7 shrink-0">{first && <Pic src={s.avatar} name={s.name} />}</div>
                    <div className={`min-w-0 flex flex-col ${mine ? "items-end" : ""}`}>
                      {first && !mine && activeChat.type !== "direct" && (
                        <span className="text-[11px] font-semibold text-slate-500 mb-0.5 ml-1">{s.name}</span>
                      )}
                      <div className={`flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                        <div
                          className={`text-[13px] leading-relaxed break-words whitespace-pre-wrap overflow-hidden ${
                            atts.length > 0 ? "p-2 space-y-2" : "px-3.5 py-2"
                          } ${m.status === "failed" ? "opacity-70 " : ""}${
                            mine
                              ? "bg-[#3a47c9] text-white rounded-2xl rounded-br-md"
                              : "bg-white border border-[#e3e8f0] rounded-2xl rounded-bl-md"
                          }`}
                        >
                          {atts.length > 0 && (
                            <div className="flex flex-col gap-1.5">
                              {atts.map((a) => {
                                const kind = a.kind || getAttachmentKind(a.mimeType);
                                if (kind === "IMAGE" && a.url) {
                                  return (
                                    <button
                                      key={a.id}
                                      type="button"
                                      onClick={() => setPreviewImg({ url: a.url, fileName: a.fileName })}
                                      className="block rounded-xl overflow-hidden max-w-[260px] focus:outline-none"
                                    >
                                      <img
                                        src={a.url}
                                        alt={a.fileName || "Image"}
                                        className="max-w-full max-h-60 object-cover rounded-xl hover:opacity-95 transition-opacity"
                                      />
                                    </button>
                                  );
                                }
                                if (kind === "VIDEO" && a.url) {
                                  return (
                                    <video
                                      key={a.id}
                                      src={a.url}
                                      controls
                                      className="max-w-[280px] max-h-60 rounded-xl bg-black"
                                    />
                                  );
                                }
                                if (kind === "AUDIO" && a.url) {
                                  return (
                                    <audio
                                      key={a.id}
                                      src={a.url}
                                      controls
                                      className="max-w-[260px] h-9"
                                    />
                                  );
                                }
                                return (
                                  <a
                                    key={a.id}
                                    href={a.url || "#"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download={a.fileName}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl max-w-[260px] transition-colors ${
                                      mine
                                        ? "bg-white/15 hover:bg-white/20 text-white"
                                        : "bg-[#f5f7fb] hover:bg-[#e8eafc] text-[#17202e]"
                                    }`}
                                  >
                                    <FileText size={18} className="shrink-0" />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-[12px] font-semibold truncate">{a.fileName || "File"}</p>
                                      {a.sizeBytes ? (
                                        <p className={`text-[10px] ${mine ? "text-white/75" : "text-slate-400"}`}>
                                          {fmtBytes(a.sizeBytes)}
                                        </p>
                                      ) : null}
                                    </div>
                                    <Download size={14} className="shrink-0 opacity-80" />
                                  </a>
                                );
                              })}
                            </div>
                          )}

                          {m.body && (
                            <div className={atts.length > 0 ? "px-1.5 pb-0.5" : ""}>{m.body}</div>
                          )}
                        </div>

                        {mine && !pending && (
                          <div className="cs-acts opacity-0 transition-opacity flex text-slate-400">
                            {m.body && (
                              <button title="Edit" onClick={() => startEdit(m)} className="p-1 hover:text-[#3a47c9]">
                                <Pencil size={13} />
                              </button>
                            )}
                            <button title="Delete" onClick={() => removeMsg(m)} className="p-1 hover:text-red-500">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 mx-1 text-[10px] text-slate-400">
                        {m.status === "failed" ? (
                          <button onClick={() => retry(m)} className="text-red-500 font-semibold flex items-center gap-1">
                            <AlertCircle size={11} />Failed · tap to retry
                          </button>
                        ) : (
                          <>
                            {fmtTime(m.createdAt)}
                            {m.editedAt && <span>· edited</span>}
                            {mine && <Tick status={statusOf(m)} />}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}

            {typingUsers?.length > 0 && (
              <div className="flex gap-2 items-center mt-1">
                <Pic src={userOf(typingUsers[0]).avatar} name={userOf(typingUsers[0]).name} />
                <div className="bg-white border border-[#e3e8f0] px-3.5 py-2.5 rounded-2xl rounded-bl-md"><Dots /></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* composer */}
          <div
            className="p-3 bg-white border-t border-[#e3e8f0] shrink-0 relative"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          >
            {editing && (
              <div className="flex items-center justify-between text-[12px] text-[#3a47c9] bg-[#e8eafc] rounded-lg px-3 py-1 mb-2">
                <span className="flex items-center gap-1.5"><Pencil size={12} />Editing message</span>
                <button onClick={onCancelEdit} className="p-0.5"><X size={14} /></button>
              </div>
            )}

            {/* Selected attachments preview strip */}
            {!editing && files.length > 0 && (
              <div className="flex gap-2 overflow-x-auto cs-noscroll pb-2 mb-1">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="relative shrink-0 bg-[#f5f7fb] border border-[#e3e8f0] rounded-xl p-1.5 flex items-center gap-2 max-w-[200px]"
                  >
                    {f.kind === "IMAGE" && f.url ? (
                      <img src={f.url} alt={f.fileName} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#e8eafc] text-[#3a47c9] flex items-center justify-center shrink-0">
                        {f.kind === "VIDEO" ? <Film size={16} /> : f.kind === "AUDIO" ? <Music size={16} /> : <FileText size={16} />}
                      </div>
                    )}
                    <div className="min-w-0 pr-4">
                      <p className="text-[11px] font-semibold text-[#17202e] truncate">{f.fileName}</p>
                      <p className="text-[10px] text-slate-400">{fmtBytes(f.sizeBytes)}</p>
                    </div>
                    <button
                      type="button"
                      title="Remove file"
                      onClick={() => onRemoveFile?.(f.id)}
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-slate-700/80 text-white flex items-center justify-center hover:bg-red-500"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {showEmoji && (
              <div
                ref={emojiWrapRef}
                className="absolute bottom-full left-3 mb-2 z-30 shadow-xl rounded-2xl overflow-hidden w-[min(320px,calc(100vw-24px))]"
              >
                <EmojiPicker
                  onEmojiClick={(emojiData) => onAddEmoji(emojiData.emoji)}
                  emojiStyle={EmojiStyle.APPLE}
                  theme={Theme.LIGHT}
                  lazyLoadEmojis={true}
                  searchPlaceholder="Search emoji..."
                  width="100%"
                  height={380}
                  previewConfig={{ showPreview: false }}
                />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={CHAT_FILE_ACCEPT}
              className="hidden"
              onChange={(e) => {
                onPickFiles?.(e.target.files);
                e.target.value = "";
              }}
            />

            <div className="flex items-center gap-1 bg-[#eef1f6] rounded-2xl px-1.5 py-1 focus-within:ring-2 focus-within:ring-[#3a47c9]/30">
              <button
                type="button"
                title="Attach files"
                disabled={!!editing}
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-400 hover:text-[#3a47c9] disabled:opacity-30"
              >
                <Paperclip size={18} />
              </button>
              <button
                ref={emojiBtnRef}
                type="button"
                title="Emoji"
                onClick={() => setShowEmoji((s) => !s)}
                className="p-2 text-slate-400 hover:text-[#3a47c9]"
              >
                <Smile size={18} />
              </button>
              <input
                value={draft}
                onChange={(e) => onDraft(e.target.value)}
                placeholder={files.length ? "Add a caption…" : `Message ${activeChat.name}`}
                maxLength={10000}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="flex-1 bg-transparent outline-none text-[13px] px-2 min-w-0"
              />
              <button
                title={editing ? "Save" : "Send"}
                onClick={handleSend}
                disabled={!canSend}
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 ${PRI}`}
              >
                {editing ? <Check size={16} /> : <Send size={15} />}
              </button>
            </div>
          </div>

          {/* Full-screen image preview lightbox */}
          {previewImg && (
            <div
              className="fixed inset-0 z-[10000] bg-black/80 flex items-center justify-center p-4"
              onClick={() => setPreviewImg(null)}
            >
              <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-2 self-end mb-2">
                  <a
                    href={previewImg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={previewImg.fileName}
                    className="p-2 rounded-lg bg-white/15 text-white hover:bg-white/25"
                    title="Download"
                  >
                    <Download size={18} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewImg(null)}
                    className="p-2 rounded-lg bg-white/15 text-white hover:bg-white/25"
                    title="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
                <img
                  src={previewImg.url}
                  alt={previewImg.fileName || "Preview"}
                  className="max-w-full max-h-[82vh] rounded-xl object-contain"
                />
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default ChatThread;

// import React, { useRef, useState, useEffect } from "react";
// import EmojiPicker, { EmojiStyle, Theme } from "emoji-picker-react";
// import {
//   Phone, Video, Paperclip, Smile, Send, Check, X, Info, Users, Lock,
//   ChevronLeft, Pencil, Trash2, AlertCircle, FileText, Download, Film, Music,
// } from "lucide-react";
// import {
//   PRI, dayLabel, fmtTime, typeLabel,
//   CHAT_FILE_ACCEPT, fmtBytes, getAttachmentKind,
// } from "./chatHelpers";
// import { Av, Dots, Pic, Tick } from "./ChatPrimitives";

// const ChatThread = ({
//   single,
//   thread,
//   setThread,
//   activeChat,
//   directOnline,
//   subtitle,
//   onSubtitleClick,
//   showInfo,
//   setShowInfo,
//   hasMore,
//   loadOlder,
//   loadingOlder,
//   isLoading,
//   isError,
//   onRetry,
//   activeMsgs,
//   me,
//   currentUser,
//   userMap,
//   userOf,
//   startEdit,
//   removeMsg,
//   retry,
//   statusOf,
//   typingUsers,
//   bottomRef,
//   editing,
//   onCancelEdit,
//   showEmoji,
//   setShowEmoji,
//   draft,
//   onDraft,
//   onAddEmoji,
//   files = [],
//   onPickFiles,
//   onRemoveFile,
//   handleSend,
// }) => {
//   const fileInputRef = useRef(null);
//   const emojiWrapRef = useRef(null);
//   const emojiBtnRef = useRef(null);
//   const [previewImg, setPreviewImg] = useState(null); // { url, fileName }

//   useEffect(() => {
//     if (!showEmoji) return;
//     const handleClickOutside = (e) => {
//       if (
//         emojiWrapRef.current &&
//         !emojiWrapRef.current.contains(e.target) &&
//         emojiBtnRef.current &&
//         !emojiBtnRef.current.contains(e.target)
//       ) {
//         setShowEmoji(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, [showEmoji, setShowEmoji]);

//   const canSend = editing ? !!draft.trim() : !!draft.trim() || files.length > 0;

//   return (
//     <main className={`${single && !thread ? "hidden" : "flex"} flex-1 min-w-0 flex-col`}>
//       {!activeChat && <div className="m-auto text-[13px] text-slate-400">Select a chat to start messaging</div>}

//       {activeChat && (
//         <>
//           {/* thread header */}
//           <div className="cs-hdr h-16 px-3 sm:px-5 bg-white border-b border-[#e3e8f0] flex items-center justify-between shrink-0">
//             <div className="flex items-center gap-3 min-w-0">
//               {single && (
//                 <button title="Back" onClick={() => setThread(false)} className="p-1.5 -ml-1 text-slate-500 hover:text-[#3a47c9]">
//                   <ChevronLeft size={22} />
//                 </button>
//               )}
//               <Av item={activeChat} online={directOnline(activeChat)} />
//               <div className="min-w-0">
//                 <div className="flex items-center gap-2">
//                   <h2 className="font-bold text-[14px] truncate min-w-0">{activeChat.name}</h2>
//                   <span className="text-[10px] font-semibold text-[#3a47c9] bg-[#e8eafc] px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
//                     {activeChat.type === "direct" ? <Lock size={9} /> : <Users size={9} />}
//                     <span className="cs-btxt">{typeLabel[activeChat.type]}</span>
//                   </span>
//                 </div>
//                 {activeChat.type === "group" ? (
//                   <button
//                     type="button"
//                     onClick={onSubtitleClick}
//                     title="View group members"
//                     className="block max-w-full text-left text-[12px] text-slate-500 hover:text-[#3a47c9] truncate transition-colors cursor-pointer"
//                   >
//                     {subtitle()}
//                   </button>
//                 ) : (
//                   <p className="text-[12px] text-slate-500 truncate">{subtitle()}</p>
//                 )}
//               </div>
//             </div>
//             <div className="flex items-center gap-1 shrink-0 text-slate-500">
//               <button title="Voice call (coming soon)" disabled className="p-2 rounded-lg disabled:opacity-40"><Phone size={17} /></button>
//               <button title="Video call (coming soon)" disabled className="p-2 rounded-lg disabled:opacity-40"><Video size={18} /></button>
//               <button
//                 title="Details"
//                 onClick={() => setShowInfo((s) => !s)}
//                 className={`p-2 rounded-lg hover:bg-[#e8eafc] hover:text-[#3a47c9] ${showInfo ? "bg-[#e8eafc] text-[#3a47c9]" : ""}`}
//               >
//                 <Info size={17} />
//               </button>
//             </div>
//           </div>

//           {/* message list */}
//           <div className="flex-1 overflow-y-auto overflow-x-hidden cs-noscroll px-3 sm:px-5 py-4 flex flex-col gap-1.5">
//             {hasMore && (
//               <button
//                 onClick={loadOlder}
//                 disabled={loadingOlder}
//                 className="self-center text-[11px] font-semibold text-[#3a47c9] bg-white border border-[#e3e8f0] px-3 py-1 rounded-full my-1 disabled:opacity-50"
//               >
//                 {loadingOlder ? "Loading…" : "Load older messages"}
//               </button>
//             )}
//             {isLoading && activeMsgs.length === 0 && <p className="m-auto text-[13px] text-slate-400">Loading messages…</p>}
//             {isError && activeMsgs.length === 0 && (
//               <p className="m-auto text-[13px] text-slate-500">
//                 Couldn’t load messages.{" "}
//                 <button onClick={onRetry} className="text-[#3a47c9] font-semibold">Retry</button>
//               </p>
//             )}
//             {!isLoading && !isError && activeMsgs.length === 0 && (
//               <p className="m-auto text-[13px] text-slate-400">No messages yet. Say hello 👋</p>
//             )}

//             {activeMsgs.map((m, i) => {
//               const prev = activeMsgs[i - 1];
//               const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
//               const dayPill = newDay && (
//                 <div key={`d-${m.id}`} className="self-center text-[11px] text-slate-500 bg-white border border-[#e3e8f0] px-3 py-0.5 rounded-full my-1">
//                   {dayLabel(m.createdAt)}
//                 </div>
//               );
//               if (m.type === "SYSTEM") {
//                 return (
//                   <React.Fragment key={m.id}>
//                     {dayPill}
//                     <div className="self-center text-[11px] text-slate-500 bg-white border border-[#e3e8f0] px-3 py-1 rounded-full my-1">
//                       {m.body} · {fmtTime(m.createdAt)}
//                     </div>
//                   </React.Fragment>
//                 );
//               }

//               const mine = m.senderId === me;
//               const s = mine
//                 ? { name: currentUser?.name || "You", avatar: currentUser?.avatar || userMap[me]?.avatar }
//                 : userOf(m.senderId);
//               const first = newDay || prev.senderId !== m.senderId || prev.type === "SYSTEM";
//               const pending = m.id.startsWith("tmp-");
//               const atts = m.attachments || [];

//               return (
//                 <React.Fragment key={m.id}>
//                   {dayPill}
//                   <div className={`cs-msg flex gap-2 max-w-[88%] sm:max-w-[78%] ${mine ? "self-end flex-row-reverse" : ""} ${first ? "mt-2" : ""}`}>
//                     <div className="w-7 shrink-0">{first && <Pic src={s.avatar} name={s.name} />}</div>
//                     <div className={`min-w-0 flex flex-col ${mine ? "items-end" : ""}`}>
//                       {first && !mine && activeChat.type !== "direct" && (
//                         <span className="text-[11px] font-semibold text-slate-500 mb-0.5 ml-1">{s.name}</span>
//                       )}
//                       <div className={`flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
//                         <div
//                           className={`text-[13px] leading-relaxed break-words whitespace-pre-wrap overflow-hidden ${
//                             atts.length > 0 ? "p-2 space-y-2" : "px-3.5 py-2"
//                           } ${m.status === "failed" ? "opacity-70 " : ""}${
//                             mine
//                               ? "bg-[#3a47c9] text-white rounded-2xl rounded-br-md"
//                               : "bg-white border border-[#e3e8f0] rounded-2xl rounded-bl-md"
//                           }`}
//                         >
//                           {atts.length > 0 && (
//                             <div className="flex flex-col gap-1.5">
//                               {atts.map((a) => {
//                                 const kind = a.kind || getAttachmentKind(a.mimeType);
//                                 if (kind === "IMAGE" && a.url) {
//                                   return (
//                                     <button
//                                       key={a.id}
//                                       type="button"
//                                       onClick={() => setPreviewImg({ url: a.url, fileName: a.fileName })}
//                                       className="block rounded-xl overflow-hidden max-w-[260px] focus:outline-none"
//                                     >
//                                       <img
//                                         src={a.url}
//                                         alt={a.fileName || "Image"}
//                                         className="max-w-full max-h-60 object-cover rounded-xl hover:opacity-95 transition-opacity"
//                                       />
//                                     </button>
//                                   );
//                                 }
//                                 if (kind === "VIDEO" && a.url) {
//                                   return (
//                                     <video
//                                       key={a.id}
//                                       src={a.url}
//                                       controls
//                                       className="max-w-[280px] max-h-60 rounded-xl bg-black"
//                                     />
//                                   );
//                                 }
//                                 if (kind === "AUDIO" && a.url) {
//                                   return (
//                                     <audio
//                                       key={a.id}
//                                       src={a.url}
//                                       controls
//                                       className="max-w-[260px] h-9"
//                                     />
//                                   );
//                                 }
//                                 return (
//                                   <a
//                                     key={a.id}
//                                     href={a.url || "#"}
//                                     target="_blank"
//                                     rel="noopener noreferrer"
//                                     download={a.fileName}
//                                     className={`flex items-center gap-2.5 px-3 py-2 rounded-xl max-w-[260px] transition-colors ${
//                                       mine
//                                         ? "bg-white/15 hover:bg-white/20 text-white"
//                                         : "bg-[#f5f7fb] hover:bg-[#e8eafc] text-[#17202e]"
//                                     }`}
//                                   >
//                                     <FileText size={18} className="shrink-0" />
//                                     <div className="min-w-0 flex-1">
//                                       <p className="text-[12px] font-semibold truncate">{a.fileName || "File"}</p>
//                                       {a.sizeBytes ? (
//                                         <p className={`text-[10px] ${mine ? "text-white/75" : "text-slate-400"}`}>
//                                           {fmtBytes(a.sizeBytes)}
//                                         </p>
//                                       ) : null}
//                                     </div>
//                                     <Download size={14} className="shrink-0 opacity-80" />
//                                   </a>
//                                 );
//                               })}
//                             </div>
//                           )}

//                           {m.body && (
//                             <div className={atts.length > 0 ? "px-1.5 pb-0.5" : ""}>{m.body}</div>
//                           )}
//                         </div>

//                         {mine && !pending && (
//                           <div className="cs-acts opacity-0 transition-opacity flex text-slate-400">
//                             {m.body && (
//                               <button title="Edit" onClick={() => startEdit(m)} className="p-1 hover:text-[#3a47c9]">
//                                 <Pencil size={13} />
//                               </button>
//                             )}
//                             <button title="Delete" onClick={() => removeMsg(m)} className="p-1 hover:text-red-500">
//                               <Trash2 size={13} />
//                             </button>
//                           </div>
//                         )}
//                       </div>
//                       <div className="flex items-center gap-1 mt-0.5 mx-1 text-[10px] text-slate-400">
//                         {m.status === "failed" ? (
//                           <button onClick={() => retry(m)} className="text-red-500 font-semibold flex items-center gap-1">
//                             <AlertCircle size={11} />Failed · tap to retry
//                           </button>
//                         ) : (
//                           <>
//                             {fmtTime(m.createdAt)}
//                             {m.editedAt && <span>· edited</span>}
//                             {mine && <Tick status={statusOf(m)} />}
//                           </>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </React.Fragment>
//               );
//             })}

//             {typingUsers?.length > 0 && (
//               <div className="flex gap-2 items-center mt-1">
//                 <Pic src={userOf(typingUsers[0]).avatar} name={userOf(typingUsers[0]).name} />
//                 <div className="bg-white border border-[#e3e8f0] px-3.5 py-2.5 rounded-2xl rounded-bl-md"><Dots /></div>
//               </div>
//             )}
//             <div ref={bottomRef} />
//           </div>

//           {/* composer */}
//           <div
//             className="p-3 bg-white border-t border-[#e3e8f0] shrink-0 relative"
//             style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
//           >
//             {editing && (
//               <div className="flex items-center justify-between text-[12px] text-[#3a47c9] bg-[#e8eafc] rounded-lg px-3 py-1 mb-2">
//                 <span className="flex items-center gap-1.5"><Pencil size={12} />Editing message</span>
//                 <button onClick={onCancelEdit} className="p-0.5"><X size={14} /></button>
//               </div>
//             )}

//             {/* Selected attachments preview strip */}
//             {!editing && files.length > 0 && (
//               <div className="flex gap-2 overflow-x-auto cs-noscroll pb-2 mb-1">
//                 {files.map((f) => (
//                   <div
//                     key={f.id}
//                     className="relative shrink-0 bg-[#f5f7fb] border border-[#e3e8f0] rounded-xl p-1.5 flex items-center gap-2 max-w-[200px]"
//                   >
//                     {f.kind === "IMAGE" && f.url ? (
//                       <img src={f.url} alt={f.fileName} className="w-10 h-10 rounded-lg object-cover shrink-0" />
//                     ) : (
//                       <div className="w-10 h-10 rounded-lg bg-[#e8eafc] text-[#3a47c9] flex items-center justify-center shrink-0">
//                         {f.kind === "VIDEO" ? <Film size={16} /> : f.kind === "AUDIO" ? <Music size={16} /> : <FileText size={16} />}
//                       </div>
//                     )}
//                     <div className="min-w-0 pr-4">
//                       <p className="text-[11px] font-semibold text-[#17202e] truncate">{f.fileName}</p>
//                       <p className="text-[10px] text-slate-400">{fmtBytes(f.sizeBytes)}</p>
//                     </div>
//                     <button
//                       type="button"
//                       title="Remove file"
//                       onClick={() => onRemoveFile?.(f.id)}
//                       className="absolute top-1 right-1 w-4 h-4 rounded-full bg-slate-700/80 text-white flex items-center justify-center hover:bg-red-500"
//                     >
//                       <X size={10} />
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {showEmoji && (
//               <div
//                 ref={emojiWrapRef}
//                 className="absolute bottom-full left-3 mb-2 z-30 shadow-xl rounded-2xl overflow-hidden w-[min(320px,calc(100vw-24px))]"
//               >
//                 <EmojiPicker
//                   onEmojiClick={(emojiData) => onAddEmoji(emojiData.emoji)}
//                   emojiStyle={EmojiStyle.APPLE}
//                   theme={Theme.LIGHT}
//                   lazyLoadEmojis={true}
//                   searchPlaceholder="Search emoji..."
//                   width="100%"
//                   height={380}
//                   previewConfig={{ showPreview: false }}
//                 />
//               </div>
//             )}

//             <input
//               ref={fileInputRef}
//               type="file"
//               multiple
//               accept={CHAT_FILE_ACCEPT}
//               className="hidden"
//               onChange={(e) => {
//                 onPickFiles?.(e.target.files);
//                 e.target.value = "";
//               }}
//             />

//             <div className="flex items-center gap-1 bg-[#eef1f6] rounded-2xl px-1.5 py-1 focus-within:ring-2 focus-within:ring-[#3a47c9]/30">
//               <button
//                 type="button"
//                 title="Attach files"
//                 disabled={!!editing}
//                 onClick={() => fileInputRef.current?.click()}
//                 className="p-2 text-slate-400 hover:text-[#3a47c9] disabled:opacity-30"
//               >
//                 <Paperclip size={18} />
//               </button>
//               <button
//                 ref={emojiBtnRef}
//                 type="button"
//                 title="Emoji"
//                 onClick={() => setShowEmoji((s) => !s)}
//                 className="p-2 text-slate-400 hover:text-[#3a47c9]"
//               >
//                 <Smile size={18} />
//               </button>
//               <input
//                 value={draft}
//                 onChange={(e) => onDraft(e.target.value)}
//                 placeholder={files.length ? "Add a caption…" : `Message ${activeChat.name}`}
//                 maxLength={10000}
//                 onKeyDown={(e) => {
//                   if (e.key === "Enter" && !e.shiftKey) {
//                     e.preventDefault();
//                     handleSend();
//                   }
//                 }}
//                 className="flex-1 bg-transparent outline-none text-[13px] px-2 min-w-0"
//               />
//               <button
//                 title={editing ? "Save" : "Send"}
//                 onClick={handleSend}
//                 disabled={!canSend}
//                 className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 ${PRI}`}
//               >
//                 {editing ? <Check size={16} /> : <Send size={15} />}
//               </button>
//             </div>
//           </div>

//           {/* Full-screen image preview lightbox */}
//           {previewImg && (
//             <div
//               className="fixed inset-0 z-[10000] bg-black/80 flex items-center justify-center p-4"
//               onClick={() => setPreviewImg(null)}
//             >
//               <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
//                 <div className="flex items-center gap-2 self-end mb-2">
//                   <a
//                     href={previewImg.url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     download={previewImg.fileName}
//                     className="p-2 rounded-lg bg-white/15 text-white hover:bg-white/25"
//                     title="Download"
//                   >
//                     <Download size={18} />
//                   </a>
//                   <button
//                     type="button"
//                     onClick={() => setPreviewImg(null)}
//                     className="p-2 rounded-lg bg-white/15 text-white hover:bg-white/25"
//                     title="Close"
//                   >
//                     <X size={18} />
//                   </button>
//                 </div>
//                 <img
//                   src={previewImg.url}
//                   alt={previewImg.fileName || "Preview"}
//                   className="max-w-full max-h-[82vh] rounded-xl object-contain"
//                 />
//               </div>
//             </div>
//           )}
//         </>
//       )}
//     </main>
//   );
// };

// export default ChatThread;