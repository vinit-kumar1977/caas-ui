import React from "react";
import { X, Pencil, Pin, Bell, BellOff, UserPlus, ShieldCheck, LogOut } from "lucide-react";
import { ROLE_LABEL, typeLabel } from "./chatHelpers";
import { Av, Pic } from "./ChatPrimitives";

const ChatInfoPanel = ({
  overlayInfo,
  onClose,
  activeChat,
  membersLoading,
  resolveMemberUser,
  renaming,
  setRenaming,
  saveRename,
  canManage,
  togglePin,
  toggleMute,
  userMap,
  onOpenAddMembers,
  me,
  currentUser,
  userOf,
  isOnline,
  changeRole,
  removeMember,
}) => {
  const memberTotal = activeChat.members?.length ?? activeChat.memberCount ?? 0;

  return (
    <aside
      className={`${
        overlayInfo ? "absolute right-0 top-0 bottom-0 z-20 shadow-2xl w-full sm:w-[300px]" : "w-[270px] shrink-0"
      } bg-white border-l border-[#e3e8f0] overflow-y-auto cs-noscroll p-5`}
    >
      {overlayInfo && (
        <button title="Close details" onClick={onClose} className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-700">
          <X size={18} />
        </button>
      )}

      <div className="flex flex-col items-center text-center mb-4">
        <Av item={activeChat} size="w-16 h-16" />
        {renaming !== null ? (
          <input
            autoFocus
            value={renaming}
            onChange={(e) => setRenaming(e.target.value)}
            onBlur={saveRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveRename();
              if (e.key === "Escape") setRenaming(null);
            }}
            className="mt-3 text-center font-bold bg-[#eef1f6] rounded-lg px-2 py-1 outline-none w-full"
            maxLength={100}
          />
        ) : (
          <h3 className="font-bold mt-3 flex items-center gap-1.5">
            {activeChat.name}
            {activeChat.type === "group" && canManage && (
              <button title="Rename" onClick={() => setRenaming(activeChat.name)} className="text-slate-400 hover:text-[#3a47c9]">
                <Pencil size={13} />
              </button>
            )}
          </h3>
        )}
        <p className="text-[12px] text-slate-500">
          {activeChat.type === "group" && memberTotal > 0
            ? `${typeLabel[activeChat.type]} · ${memberTotal} ${memberTotal === 1 ? "member" : "members"}`
            : typeLabel[activeChat.type]}
        </p>
      </div>

      <div className="flex gap-2 mb-2">
        <button
          onClick={togglePin}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold ${
            activeChat.pinned ? "bg-[#e8eafc] text-[#3a47c9]" : "bg-[#f5f7fb] text-slate-600"
          }`}
        >
          <Pin size={13} />{activeChat.pinned ? "Unpin" : "Pin"}
        </button>
        <button
          onClick={toggleMute}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold ${
            activeChat.muted ? "bg-[#e8eafc] text-[#3a47c9]" : "bg-[#f5f7fb] text-slate-600"
          }`}
        >
          {activeChat.muted ? <Bell size={13} /> : <BellOff size={13} />}
          {activeChat.muted ? "Unmute" : "Mute 8h"}
        </button>
      </div>

      {activeChat.type === "direct" ? (
        <div className="border-t border-[#e3e8f0] py-4 text-[13px]">
          <p className="font-semibold mb-1">Contact</p>
          <p className="text-slate-500">{userMap[activeChat.otherId]?.email || activeChat.name}</p>
        </div>
      ) : (
        <div className="border-t border-[#e3e8f0] py-4">
          <p className="text-[13px] font-semibold mb-2 flex justify-between items-center">
            Members <span className="text-slate-400 font-medium">{memberTotal || ""}</span>
          </p>
          {canManage && (
            <button
              onClick={onOpenAddMembers}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 mb-2 rounded-lg text-[12px] font-semibold bg-[#e8eafc] text-[#3a47c9]"
            >
              <UserPlus size={13} />Add members
            </button>
          )}
          {membersLoading && !activeChat.members && (
            <p className="text-[12px] text-slate-400">Loading members…</p>
          )}
          {!membersLoading && !activeChat.members && (
            <p className="text-[12px] text-slate-400">Member list not available.</p>
          )}
          {(activeChat.members || []).map((mb) => {
            const u = resolveMemberUser
              ? resolveMemberUser(mb)
              : mb.userId === me
              ? { name: "You", avatar: currentUser?.avatar || userMap[me]?.avatar }
              : userOf(mb.userId);
            const isMe = mb.userId === me, isOwner = mb.role === "OWNER";
            return (
              <div key={mb.userId} className="flex items-center gap-2.5 py-1.5">
                <div className="relative shrink-0">
                  <Pic src={u.avatar} name={u.name} size="w-8 h-8" />
                  {!isMe && (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        isOnline(mb.userId) ? "bg-[#14a37f]" : "bg-slate-300"
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[13px] truncate">{u.name}</span>
                  {u.username && (
                    <span className="block text-[10px] text-slate-400 truncate">@{u.username}</span>
                  )}
                </div>
                <span className="ml-auto text-[10px] font-semibold text-[#3a47c9] bg-[#e8eafc] px-2 py-0.5 rounded-full shrink-0">
                  {ROLE_LABEL[mb.role] || "Member"}
                </span>
                {activeChat.role === "OWNER" && !isOwner && (
                  <button
                    title={mb.role === "ADMIN" ? "Make member" : "Make admin"}
                    onClick={() => changeRole(mb.userId, mb.role === "ADMIN" ? "MEMBER" : "ADMIN")}
                    className="text-slate-400 hover:text-[#3a47c9]"
                  >
                    <ShieldCheck size={14} />
                  </button>
                )}
                {canManage && !isOwner && !isMe && (
                  <button title="Remove" onClick={() => removeMember(mb.userId)} className="text-slate-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                )}
              </div>
            );
          })}
          {activeChat.role !== "OWNER" && (
            <button
              onClick={() => removeMember(me, true)}
              className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold text-red-600 bg-red-50 hover:bg-red-100"
            >
              <LogOut size={13} />Leave group
            </button>
          )}
        </div>
      )}
    </aside>
  );
};

export default ChatInfoPanel;

// import React from "react";
// import { X, Pencil, Pin, Bell, BellOff, UserPlus, ShieldCheck, LogOut } from "lucide-react";
// import { ROLE_LABEL, typeLabel } from "./chatHelpers";
// import { Av, Pic } from "./ChatPrimitives";

// const ChatInfoPanel = ({
//   overlayInfo,
//   onClose,
//   activeChat,
//   membersLoading,
//   resolveMemberUser,
//   renaming,
//   setRenaming,
//   saveRename,
//   canManage,
//   togglePin,
//   toggleMute,
//   userMap,
//   onOpenAddMembers,
//   me,
//   currentUser,
//   userOf,
//   isOnline,
//   changeRole,
//   removeMember,
// }) => (
//   <aside
//     className={`${
//       overlayInfo ? "absolute right-0 top-0 bottom-0 z-20 shadow-2xl w-full sm:w-[300px]" : "w-[270px] shrink-0"
//     } bg-white border-l border-[#e3e8f0] overflow-y-auto cs-noscroll p-5`}
//   >
//     {overlayInfo && (
//       <button title="Close details" onClick={onClose} className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-700">
//         <X size={18} />
//       </button>
//     )}

//     <div className="flex flex-col items-center text-center mb-4">
//       <Av item={activeChat} size="w-16 h-16" />
//       {renaming !== null ? (
//         <input
//           autoFocus
//           value={renaming}
//           onChange={(e) => setRenaming(e.target.value)}
//           onBlur={saveRename}
//           onKeyDown={(e) => {
//             if (e.key === "Enter") saveRename();
//             if (e.key === "Escape") setRenaming(null);
//           }}
//           className="mt-3 text-center font-bold bg-[#eef1f6] rounded-lg px-2 py-1 outline-none w-full"
//           maxLength={100}
//         />
//       ) : (
//         <h3 className="font-bold mt-3 flex items-center gap-1.5">
//           {activeChat.name}
//           {activeChat.type === "group" && canManage && (
//             <button title="Rename" onClick={() => setRenaming(activeChat.name)} className="text-slate-400 hover:text-[#3a47c9]">
//               <Pencil size={13} />
//             </button>
//           )}
//         </h3>
//       )}
//       <p className="text-[12px] text-slate-500">{typeLabel[activeChat.type]}</p>
//     </div>

//     <div className="flex gap-2 mb-2">
//       <button
//         onClick={togglePin}
//         className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold ${
//           activeChat.pinned ? "bg-[#e8eafc] text-[#3a47c9]" : "bg-[#f5f7fb] text-slate-600"
//         }`}
//       >
//         <Pin size={13} />{activeChat.pinned ? "Unpin" : "Pin"}
//       </button>
//       <button
//         onClick={toggleMute}
//         className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold ${
//           activeChat.muted ? "bg-[#e8eafc] text-[#3a47c9]" : "bg-[#f5f7fb] text-slate-600"
//         }`}
//       >
//         {activeChat.muted ? <Bell size={13} /> : <BellOff size={13} />}
//         {activeChat.muted ? "Unmute" : "Mute 8h"}
//       </button>
//     </div>

//     {activeChat.type === "direct" ? (
//       <div className="border-t border-[#e3e8f0] py-4 text-[13px]">
//         <p className="font-semibold mb-1">Contact</p>
//         <p className="text-slate-500">{userMap[activeChat.otherId]?.email || activeChat.name}</p>
//       </div>
//     ) : (
//       <div className="border-t border-[#e3e8f0] py-4">
//         <p className="text-[13px] font-semibold mb-2 flex justify-between items-center">
//           Members <span className="text-slate-400 font-medium">{activeChat.members?.length ?? ""}</span>
//         </p>
//         {canManage && (
//           <button
//             onClick={onOpenAddMembers}
//             className="w-full flex items-center justify-center gap-1.5 py-1.5 mb-2 rounded-lg text-[12px] font-semibold bg-[#e8eafc] text-[#3a47c9]"
//           >
//             <UserPlus size={13} />Add members
//           </button>
//         )}
//         {!activeChat.members && <p className="text-[12px] text-slate-400">Member list not available.</p>}
//         {(activeChat.members || []).map((mb) => {
//           const u = mb.userId === me
//             ? { name: "You", avatar: currentUser?.avatar || userMap[me]?.avatar }
//             : userOf(mb.userId);
//           const isMe = mb.userId === me, isOwner = mb.role === "OWNER";
//           return (
//             <div key={mb.userId} className="flex items-center gap-2.5 py-1.5">
//               <div className="relative">
//                 <Pic src={u.avatar} name={u.name} size="w-8 h-8" />
//                 {!isMe && (
//                   <span
//                     className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
//                       isOnline(mb.userId) ? "bg-[#14a37f]" : "bg-slate-300"
//                     }`}
//                   />
//                 )}
//               </div>
//               <span className="text-[13px] truncate">{u.name}</span>
//               <span className="ml-auto text-[10px] font-semibold text-[#3a47c9] bg-[#e8eafc] px-2 py-0.5 rounded-full shrink-0">
//                 {ROLE_LABEL[mb.role] || "Member"}
//               </span>
//               {activeChat.role === "OWNER" && !isOwner && (
//                 <button
//                   title={mb.role === "ADMIN" ? "Make member" : "Make admin"}
//                   onClick={() => changeRole(mb.userId, mb.role === "ADMIN" ? "MEMBER" : "ADMIN")}
//                   className="text-slate-400 hover:text-[#3a47c9]"
//                 >
//                   <ShieldCheck size={14} />
//                 </button>
//               )}
//               {canManage && !isOwner && !isMe && (
//                 <button title="Remove" onClick={() => removeMember(mb.userId)} className="text-slate-400 hover:text-red-500">
//                   <X size={14} />
//                 </button>
//               )}
//             </div>
//           );
//         })}
//         {activeChat.role !== "OWNER" && (
//           <button
//             onClick={() => removeMember(me, true)}
//             className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold text-red-600 bg-red-50 hover:bg-red-100"
//           >
//             <LogOut size={13} />Leave group
//           </button>
//         )}
//       </div>
//     )}
//   </aside>
// );

// export default ChatInfoPanel;