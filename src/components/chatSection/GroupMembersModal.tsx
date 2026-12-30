import React, { useState, useMemo } from "react";
import { X, Search, UserPlus, ShieldCheck, Users } from "lucide-react";
import { PRI, ROLE_LABEL } from "./chatHelpers";
import { Av, Pic } from "./ChatPrimitives";

const GroupMembersModal = ({
  activeChat,
  members,
  loading,
  me,
  canManage,
  resolveMemberUser,
  isOnline,
  onClose,
  onOpenAddMembers,
  changeRole,
  removeMember,
}) => {
  const [q, setQ] = useState("");
  const list = members || [];
  const total = list.length || activeChat.memberCount || 0;
  const onlineCount = list.filter((m) => m.userId !== me && isOnline(m.userId)).length;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return list;
    return list.filter((mb) => {
      const u = resolveMemberUser(mb);
      return (
        u.name.toLowerCase().includes(term) ||
        (u.username && u.username.toLowerCase().includes(term))
      );
    });
  }, [list, q, resolveMemberUser]);

  return (
    <div
      className="absolute inset-0 z-40 bg-slate-900/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-[420px] max-w-full shadow-xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e3e8f0]">
          <div className="flex items-center gap-3 min-w-0">
            <Av item={activeChat} size="w-10 h-10" />
            <div className="min-w-0">
              <h3 className="font-bold text-[15px] truncate">{activeChat.name}</h3>
              <p className="text-[12px] text-slate-500 flex items-center gap-1">
                <Users size={12} className="text-[#3a47c9]" />
                {total} {total === 1 ? "member" : "members"}
                {onlineCount > 0 && <span className="text-[#14a37f]">· {onlineCount} online</span>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={17} />
          </button>
        </div>

        {/* Search (5 se zyada members hone par) */}
        {list.length > 5 && (
          <div className="px-5 pt-3">
            <div className="flex items-center gap-2 bg-[#eef1f6] rounded-xl px-3 h-9">
              <Search size={14} className="text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search members…"
                className="bg-transparent outline-none w-full text-[13px] placeholder-slate-400"
              />
            </div>
          </div>
        )}

        {/* Member List */}
        <div className="flex-1 overflow-y-auto cs-noscroll px-5 py-3">
          {loading && list.length === 0 && (
            <p className="text-center text-[12px] text-slate-400 py-6">Loading members…</p>
          )}
          {!loading && filtered.length === 0 && (
            <p className="text-center text-[12px] text-slate-400 py-6">No members found.</p>
          )}
          {filtered.map((mb) => {
            const u = resolveMemberUser(mb);
            const isMe = mb.userId === me;
            const isOwner = mb.role === "OWNER";

            return (
              <div
                key={mb.userId}
                className="flex items-center gap-2.5 py-2 px-2 rounded-xl hover:bg-[#f5f7fb] transition-colors"
              >
                <div className="relative shrink-0">
                  <Pic src={u.avatar} name={u.name} size="w-9 h-9" text="text-[11px]" />
                  {!isMe && (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        isOnline(mb.userId) ? "bg-[#14a37f]" : "bg-slate-300"
                      }`}
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#17202e] truncate">{u.name}</p>
                  {u.username && (
                    <p className="text-[11px] text-slate-400 truncate">@{u.username}</p>
                  )}
                </div>

                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                    isOwner
                      ? "bg-amber-50 text-amber-700"
                      : mb.role === "ADMIN"
                      ? "bg-[#e8eafc] text-[#3a47c9]"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {ROLE_LABEL[mb.role] || "Member"}
                </span>

                {activeChat.role === "OWNER" && !isOwner && (
                  <button
                    title={mb.role === "ADMIN" ? "Make member" : "Make admin"}
                    onClick={() => changeRole(mb.userId, mb.role === "ADMIN" ? "MEMBER" : "ADMIN")}
                    className="p-1 text-slate-400 hover:text-[#3a47c9]"
                  >
                    <ShieldCheck size={14} />
                  </button>
                )}

                {canManage && !isOwner && !isMe && (
                  <button
                    title="Remove member"
                    onClick={() => removeMember(mb.userId)}
                    className="p-1 text-slate-400 hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[#e3e8f0] bg-[#f9fafc]">
          {canManage ? (
            <button
              onClick={() => {
                onClose();
                onOpenAddMembers();
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-semibold ${PRI}`}
            >
              <UserPlus size={14} />
              Add members
            </button>
          ) : (
            <span />
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-[12px] font-semibold text-slate-600 hover:bg-slate-200/70"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupMembersModal;