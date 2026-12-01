import React from "react";
import { Check, CheckCheck, Clock } from "lucide-react";
import { GC, initials, resolveFileUrl } from "./chatHelpers";

export const Pic = ({ src, name, size = "w-7 h-7", text = "text-[10px]" }) => {
  const url = resolveFileUrl(src);
  return url ? (
    <img src={url} alt="" className={`${size} rounded-full object-cover shrink-0`} />
  ) : (
    <div
      className={`${size} ${text} rounded-full text-white flex items-center justify-center font-semibold shrink-0`}
      style={{ background: GC[(name || "").length % GC.length] }}
    >
      {initials(name)}
    </div>
  );
};

export const Av = ({ item, size = "w-10 h-10", online }) => {
  const url = resolveFileUrl(item.avatar);
  let inner;
  if (url && item.type === "direct") {
    inner = <img src={url} alt={item.name} className={`${size} rounded-full object-cover`} />;
  } else {
    inner = (
      <div
        className={`${size} ${item.type === "direct" ? "rounded-full" : "rounded-xl"} text-white flex items-center justify-center font-semibold text-xs`}
        style={{ background: GC[item.name.length % GC.length] }}
      >
        {initials(item.name)}
      </div>
    );
  }
  return (
    <div className="relative shrink-0">
      {inner}
      {online !== undefined && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${online ? "bg-[#14a37f]" : "bg-slate-300"
            }`}
        />
      )}
    </div>
  );
};

export const Tick = ({ status }) => {
  const s = (status || "").toLowerCase();
  if (s === "sending" || s === "pending") return <Clock size={11} className="inline shrink-0" />;
  if (s === "read" || s === "seen") return <CheckCheck size={13} className="inline shrink-0 text-[#3a47c9]" />;
  if (s === "delivered") return <CheckCheck size={13} className="inline shrink-0" />;
  return <Check size={13} className="inline shrink-0" />;
};

export const Dots = () => (
  <span className="inline-flex items-center gap-[2px] ml-0.5 align-middle">
    <span className="w-1 h-1 rounded-full bg-current animate-bounce [animation-delay:0ms]" />
    <span className="w-1 h-1 rounded-full bg-current animate-bounce [animation-delay:150ms]" />
    <span className="w-1 h-1 rounded-full bg-current animate-bounce [animation-delay:300ms]" />
  </span>
);

// import React from "react";
// import { Check, CheckCheck, Clock } from "lucide-react";
// import { GC, initials } from "./chatHelpers";

// export const Pic = ({ src, name, size = "w-7 h-7", text = "text-[10px]" }) =>
//   src ? (
//     <img src={src} alt="" className={`${size} rounded-full object-cover shrink-0`} />
//   ) : (
//     <div
//       className={`${size} ${text} rounded-full text-white flex items-center justify-center font-semibold shrink-0`}
//       style={{ background: GC[(name || "").length % GC.length] }}
//     >
//       {initials(name)}
//     </div>
//   );

// export const Av = ({ item, size = "w-10 h-10", online }) => {
//   let inner;
//   if (item.avatar && item.type === "direct") {
//     inner = <img src={item.avatar} alt={item.name} className={`${size} rounded-full object-cover`} />;
//   } else {
//     inner = (
//       <div
//         className={`${size} ${item.type === "direct" ? "rounded-full" : "rounded-xl"} text-white flex items-center justify-center font-semibold text-xs`}
//         style={{ background: GC[item.name.length % GC.length] }}
//       >
//         {initials(item.name)}
//       </div>
//     );
//   }
//   return (
//     <div className="relative shrink-0">
//       {inner}
//       {online !== undefined && (
//         <span
//           className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
//             online ? "bg-[#14a37f]" : "bg-slate-300"
//           }`}
//         />
//       )}
//     </div>
//   );
// };

// export const Tick = ({ status }) =>
//   status === "sending" ? <Clock size={11} className="text-slate-400" />
//   : status === "sent" ? <Check size={12} className="text-slate-400" />
//   : status === "delivered" ? <CheckCheck size={12} className="text-slate-400" />
//   : <CheckCheck size={12} className="text-[#3a47c9]" />;

// export const Dots = () => (
//   <span className="inline-flex items-center gap-0.5 align-middle">
//     {[0, 1, 2].map((i) => (
//       <span
//         key={i}
//         className="w-1 h-1 rounded-full bg-[#3a47c9] animate-bounce"
//         style={{ animationDelay: `${i * 0.15}s` }}
//       />
//     ))}
//   </span>
// );