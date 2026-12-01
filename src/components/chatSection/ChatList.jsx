import React from "react";
import { Search, Plus, Pin, BellOff, AlertCircle } from "lucide-react";
import { PRI } from "./chatHelpers";
import { Av, Dots } from "./ChatPrimitives";

const TABS = ["All", "Private", "Groups", "Unread"];

const ChatList = ({
  single,
  thread,
  search,
  setSearch,
  onOpenNewChat,
  tab,
  setTab,
  totalUnread,
  isLoading,
  isError,
  onRetry,
  visible,
  activeId,
  openChat,
  directOnline,
  preview,
  shownUnread,
}) => (
  <aside
    className={`${
      single ? (thread ? "hidden" : "flex w-full flex-col") : "flex w-[340px] shrink-0 flex-col"
    } bg-white border-r border-[#e3e8f0]`}
  >
    <div className="p-3 flex items-center gap-2">
      <div className="flex-1 flex items-center gap-2 bg-[#eef1f6] rounded-xl px-3 h-9">
        <Search size={14} className="text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats"
          className="bg-transparent outline-none w-full text-[13px] placeholder-slate-400"
        />
      </div>
      <button
        title="New chat"
        onClick={onOpenNewChat}
        className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${PRI}`}
      >
        <Plus size={17} />
      </button>
    </div>

    <div className="flex gap-0.5 px-2.5 pb-2 overflow-x-auto cs-noscroll">
      {TABS.map((t) => (
        <button
          key={t}
          onClick={() => setTab(t)}
          className={`px-2 py-1 rounded-full text-[12px] font-medium whitespace-nowrap flex items-center gap-1 ${
            tab === t ? "bg-[#e8eafc] text-[#3a47c9] font-semibold" : "text-slate-500 hover:bg-slate-50"
          }`}
        >
          {t}
          {t === "Unread" && totalUnread > 0 && (
            <span className="bg-[#3a47c9] text-white text-[9px] min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center">
              {totalUnread}
            </span>
          )}
        </button>
      ))}
    </div>

    <div className="flex-1 overflow-y-auto cs-noscroll px-2 pb-3">
      {isLoading && <p className="text-center text-[12px] text-slate-400 mt-8">Loading chats…</p>}
      {isError && (
        <div className="text-center mt-8 text-[12px] text-slate-500">
          <AlertCircle size={18} className="mx-auto mb-1 text-red-400" />
          Couldn’t load chats.
          <button onClick={onRetry} className="block mx-auto mt-1 text-[#3a47c9] font-semibold">
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && visible.length === 0 && (
        <p className="text-center text-[12px] text-slate-400 mt-8">No chats found. Try another filter.</p>
      )}
      {visible.map((c) => {
        const on = c.id === activeId, pv = preview(c), un = shownUnread(c);
        return (
          <button
            key={c.id}
            onClick={() => openChat(c.id)}
            className={`w-full text-left flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
              on ? "bg-[#e8eafc]" : "hover:bg-[#f5f7fb]"
            }`}
          >
            <Av item={c} online={directOnline(c)} />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline gap-2">
                <span className="text-[13px] font-semibold truncate flex items-center gap-1">
                  {c.name}
                  {c.pinned && <Pin size={10} className="text-slate-400 shrink-0" />}
                  {c.muted && <BellOff size={10} className="text-slate-400 shrink-0" />}
                </span>
                <span className={`text-[10px] shrink-0 ${un ? "text-[#3a47c9] font-semibold" : "text-slate-400"}`}>
                  {c.time}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                {pv === null ? (
                  <p className="text-[12px] text-[#3a47c9] truncate">typing <Dots /></p>
                ) : (
                  <p className={`text-[12px] truncate ${un ? "text-[#17202e] font-medium" : "text-slate-500"}`}>{pv}</p>
                )}
                {un > 0 && (
                  <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3a47c9] text-white text-[10px] font-semibold flex items-center justify-center">
                    {un}
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  </aside>
);

export default ChatList;