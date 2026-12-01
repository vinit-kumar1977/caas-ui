import React from "react";
import { X, Check } from "lucide-react";
import { PRI } from "./chatHelpers";
import { Pic } from "./ChatPrimitives";

const NewChatModal = ({ nc, setNc, usersLoading, pickerUsers, createChat, isSubmitting }) => (
  <div className="absolute inset-0 z-40 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setNc(null)}>
    <div className="bg-white rounded-2xl w-[420px] max-w-full p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-[16px]">{nc.type === "add" ? "Add members" : "New conversation"}</h3>
        <button onClick={() => setNc(null)} className="p-1 text-slate-400 hover:text-slate-700"><X size={17} /></button>
      </div>

      {nc.type !== "add" && (
        <div className="flex gap-1 bg-[#eef1f6] rounded-xl p-1 mb-3">
          {[["direct", "Private"], ["group", "Group"]].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setNc({ type: k, name: "", sel: [] })}
              className={`flex-1 py-1.5 rounded-lg text-[12px] font-semibold ${
                nc.type === k ? "bg-white text-[#3a47c9] shadow-sm" : "text-slate-500"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      )}

      {nc.type === "group" && (
        <input
          value={nc.name}
          onChange={(e) => setNc({ ...nc, name: e.target.value })}
          placeholder="Group name"
          maxLength={100}
          className="w-full bg-[#eef1f6] rounded-xl px-3 h-10 text-[13px] outline-none mb-3 focus:ring-2 focus:ring-[#3a47c9]/30"
        />
      )}

      <p className="text-[12px] text-slate-500 mb-1.5">
        {nc.type === "direct" ? "Choose one person" : nc.type === "group" ? "Add members (you’ll be the owner)" : "Choose people to add"}
      </p>

      <div className="max-h-52 overflow-y-auto cs-noscroll mb-4">
        {usersLoading && <p className="text-[12px] text-slate-400 p-2">Loading users…</p>}
        {!usersLoading && pickerUsers.length === 0 && <p className="text-[12px] text-slate-400 p-2">No users available.</p>}
        {pickerUsers.map((u) => {
          const on = nc.sel.includes(u.id);
          return (
            <button
              key={u.id}
              onClick={() =>
                setNc({
                  ...nc,
                  sel: nc.type === "direct" ? [u.id] : on ? nc.sel.filter((x) => x !== u.id) : [...nc.sel, u.id],
                })
              }
              className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left ${on ? "bg-[#e8eafc]" : "hover:bg-[#f5f7fb]"}`}
            >
              <Pic src={u.avatar} name={u.name} size="w-8 h-8" />
              <span className="text-[13px] flex-1 truncate">{u.name}</span>
              {on && <Check size={15} className="text-[#3a47c9]" />}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={() => setNc(null)} className="px-4 py-2 rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-100">
          Cancel
        </button>
        <button
          onClick={createChat}
          disabled={isSubmitting}
          className={`px-4 py-2 rounded-xl text-[13px] font-semibold disabled:opacity-50 ${PRI}`}
        >
          {nc.type === "direct" ? "Start chat" : nc.type === "group" ? "Create group" : "Add"}
        </button>
      </div>
    </div>
  </div>
);

export default NewChatModal;