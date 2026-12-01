import React from "react";
import { format, isToday, isYesterday, parseISO, isValid, formatDistanceToNowStrict } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PlusCircle, Edit3, Trash2, LogIn, LogOut, ShieldAlert, KeyRound, AlertTriangle, Activity, Info, Globe } from "lucide-react";
import { getActionKind, getActionLabel, getModuleLabel } from "@/config/constants/activity.constants";

const timeAgo = (date) => {
  if (!isValid(date)) return "";
  return formatDistanceToNowStrict(date, { addSuffix: true });
};

const THEMES = {
  create: { color: "emerald", Icon: PlusCircle },
  update: { color: "blue", Icon: Edit3 },
  delete: { color: "rose", Icon: Trash2 },
  login: { color: "purple", Icon: LogIn },
  logout: { color: "slate", Icon: LogOut },
  security: { color: "indigo", Icon: KeyRound },
  warning: { color: "amber", Icon: AlertTriangle },
  danger: { color: "red", Icon: ShieldAlert },
  other: { color: "gray", Icon: Activity },
};

// Full class names are written out so Tailwind can see them.
const COLOR_CLASSES = {
  emerald: { cardBg: "bg-emerald-50/30 hover:bg-emerald-50/50", border: "border-emerald-200", text: "text-emerald-700", iconBg: "bg-emerald-100", iconColor: "text-emerald-600", badgeBg: "bg-emerald-100", tableBadgeBg: "bg-emerald-50 text-emerald-600 border border-emerald-100" },
  blue: { cardBg: "bg-blue-50/30 hover:bg-blue-50/50", border: "border-blue-200", text: "text-blue-700", iconBg: "bg-blue-100", iconColor: "text-blue-600", badgeBg: "bg-blue-100", tableBadgeBg: "bg-blue-50 text-blue-600 border border-blue-100" },
  rose: { cardBg: "bg-rose-50/40 hover:bg-rose-50/60", border: "border-rose-300", text: "text-rose-700", iconBg: "bg-rose-100", iconColor: "text-rose-600", badgeBg: "bg-rose-100", tableBadgeBg: "bg-rose-50 text-rose-600 border border-rose-100" },
  purple: { cardBg: "bg-purple-50/30 hover:bg-purple-50/50", border: "border-purple-200", text: "text-purple-700", iconBg: "bg-purple-100", iconColor: "text-purple-600", badgeBg: "bg-purple-100", tableBadgeBg: "bg-purple-50 text-purple-600 border border-purple-100" },
  slate: { cardBg: "bg-slate-50/30 hover:bg-slate-50/50", border: "border-slate-200", text: "text-slate-700", iconBg: "bg-slate-100", iconColor: "text-slate-600", badgeBg: "bg-slate-200", tableBadgeBg: "bg-slate-100 text-slate-600 border border-slate-200" },
  indigo: { cardBg: "bg-indigo-50/30 hover:bg-indigo-50/50", border: "border-indigo-200", text: "text-indigo-700", iconBg: "bg-indigo-100", iconColor: "text-indigo-600", badgeBg: "bg-indigo-100", tableBadgeBg: "bg-indigo-50 text-indigo-600 border border-indigo-100" },
  amber: { cardBg: "bg-amber-50/30 hover:bg-amber-50/50", border: "border-amber-200", text: "text-amber-700", iconBg: "bg-amber-100", iconColor: "text-amber-600", badgeBg: "bg-amber-100", tableBadgeBg: "bg-amber-50 text-amber-600 border border-amber-100" },
  red: { cardBg: "bg-red-50/40 hover:bg-red-50/60", border: "border-red-300", text: "text-red-700", iconBg: "bg-red-100", iconColor: "text-red-600", badgeBg: "bg-red-100", tableBadgeBg: "bg-red-50 text-red-600 border border-red-100" },
  gray: { cardBg: "bg-gray-50/30 hover:bg-gray-50/50", border: "border-gray-200", text: "text-gray-700", iconBg: "bg-gray-100", iconColor: "text-gray-600", badgeBg: "bg-gray-200", tableBadgeBg: "bg-gray-100 text-gray-600 border border-gray-200" },
};

const getActionTheme = (action = "") => {
  const { color, Icon } = THEMES[getActionKind(action)] || THEMES.other;
  return { ...COLOR_CLASSES[color], Icon, badgeText: getActionLabel(action) };
};

// Short one-line sentence for the card header.
const describe = (log) => {
  const kind = getActionKind(log.action);
  const mod = getModuleLabel(log.module);
  if (kind === "login") return { verb: "logged into the system", showModule: false };
  if (kind === "logout") return { verb: "logged out", showModule: false };
  if (log.action === "LOGIN_FAILED") return { verb: "had a failed login attempt", showModule: false };
  if (log.action === "SESSION_REVOKED") return { verb: "was signed out from another device", showModule: false };
  if (kind === "security") return { verb: `${getActionLabel(log.action).toLowerCase()} for`, showModule: false, tail: "their account" };
  if (log.action === "created") return { verb: "created a record in", showModule: true };
  if (log.action === "updated") return { verb: "updated a record in", showModule: true };
  if (log.action === "deleted") return { verb: "deleted a record in", showModule: true };
  return { verb: `${getActionLabel(log.action).toLowerCase()} in`, showModule: true, mod };
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Replace ids with their resolved names; unknown ids stay as they are.
const resolveValue = (val, idNameMap = {}) => {
  if (typeof val === "string" && UUID_RE.test(val)) return idNameMap[val] || val;
  if (Array.isArray(val)) return val.map((v) => resolveValue(v, idNameMap));
  return val;
};

const formatValue = (val, idNameMap = {}) => {
  if (val === null || val === undefined || val === "") return "Empty";
  const resolved = resolveValue(val, idNameMap);
  if (Array.isArray(resolved)) {
    if (resolved.length === 0) return "Empty";
    if (resolved.every((v) => typeof v !== "object")) return resolved.join(", ");
  }
  if (typeof resolved === "object") {
    try {
      return Object.keys(resolved).length === 0 ? "Empty" : JSON.stringify(resolved);
    } catch (e) {
      return "Object Data";
    }
  }
  return String(resolved);
};

const parseChanges = (oldVal = {}, newVal = {}, idNameMap = {}) => {
  const changes = [];
  const safeOldVal = typeof oldVal === "object" && oldVal !== null ? oldVal : {};
  const safeNewVal = typeof newVal === "object" && newVal !== null ? newVal : {};
  
  const allKeys = new Set([...Object.keys(safeOldVal), ...Object.keys(safeNewVal)]);
  
  allKeys.forEach((key) => {
    // Ignore internal timestamp keys
    if (["createdAt", "updatedAt", "deletedAt", "id"].includes(key)) return;

    const oldFormatted = formatValue(safeOldVal[key], idNameMap);
    const newFormatted = formatValue(safeNewVal[key], idNameMap);
    
    // Sirf wahi fields push hongi jinki values mein actual change ho
    if (oldFormatted !== newFormatted && !(oldFormatted === "Empty" && newFormatted === "Empty")) {
      changes.push({
        field: key,
        old: oldFormatted,
        new: newFormatted
      });
    }
  });
  
  return changes;
};

const getAvatarColor = (id) => {
  const colors = [
    "bg-indigo-600", "bg-emerald-600", "bg-amber-600", "bg-rose-600", "bg-cyan-600"
  ];
  if (!id) return colors[0];
  const index = String(id).charCodeAt(0) % colors.length;
  return colors[index];
};

const ActivityTimeline = ({ activities = [], userNameMap = {}, idNameMap = {} }) => {
  const groupedActivities = activities.reduce((acc, log) => {
    if (!log.createdAt) return acc;
    const date = parseISO(log.createdAt);
    if (!isValid(date)) return acc;

    let dateLabel = format(date, "MMMM dd, yyyy");
    if (isToday(date)) dateLabel = "Today";
    else if (isYesterday(date)) dateLabel = "Yesterday";

    if (!acc[dateLabel]) acc[dateLabel] = [];
    acc[dateLabel].push(log);
    return acc;
  }, {});

  return (
    <div className="w-full max-w-2xl mx-auto font-sans pb-10">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-up { animation: fadeUp 0.5s ease-out forwards; }
        
        /* Custom scrollbar for horizontal X-axis table scrolling */
        .custom-scrollbar::-webkit-scrollbar { height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}} />

      {Object.entries(groupedActivities).map(([dateLabel, logs], groupIndex) => (
        <div key={dateLabel} className="relative mb-8 animate-fade-up" style={{ animationDelay: `${groupIndex * 0.1}s`, opacity: 0 }}>
          
          <div className="flex items-center justify-start relative mb-6">
            <span className="bg-white text-gray-700 px-4 py-1.5 rounded-full text-sm font-semibold z-10 border border-gray-200 shadow-sm">
              {dateLabel}
            </span>
            <div className="absolute left-0 w-full h-px bg-gray-200 z-0"></div>
          </div>

          <div className="relative">
            <div className="absolute left-[19px] sm:left-[23px] top-4 bottom-0 w-[2px] bg-gray-200/60 z-0"></div>

            {logs.map((log, index) => {
              const date = parseISO(log.createdAt);
              const timeString = format(date, "hh:mm a");
              const timeAgoStr = timeAgo(date);
              
              const changes = parseChanges(log.oldValue, log.newValue, idNameMap);
              const userName =
                log.actor?.name ||
                log.actorName ||
                log.metadata?.actorName ||
                userNameMap[log.actorId] ||
                log.actorId?.substring(0, 8) ||
                "System";
              const initials = userName.substring(0, 2).toUpperCase();
              
              const theme = getActionTheme(log.action);
              const TimelineIcon = theme.Icon;
              const isDeleteAction = getActionKind(log.action) === "delete";
              const desc = describe(log);
              const entityName =
                (log.newValue && (log.newValue.name || log.newValue.title)) ||
                (log.oldValue && (log.oldValue.name || log.oldValue.title)) ||
                null;
              const ip = log.metadata?.ip;
              const browser = log.metadata?.browser;

              return (
                <div key={log.id} className="relative pl-12 sm:pl-16 py-4 group animate-fade-up" style={{ animationDelay: `${index * 0.05}s`, opacity: 0 }}>
                  
                  <div className={`absolute left-[7px] sm:left-[11px] top-5 z-10 w-7 h-7 rounded-full ring-4 ring-gray-50 flex items-center justify-center shadow-sm ${theme.iconBg} border border-white transition-transform group-hover:scale-110 duration-300`}>
                    <TimelineIcon className={`w-3.5 h-3.5 ${theme.iconColor}`} />
                  </div>

                  <div className={`${theme.cardBg} border ${theme.border} rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group-hover:-translate-y-0.5`}>
                    
                    <div className="p-4 border-b border-gray-100/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar className={`h-8 w-8 rounded-lg text-white shadow-sm ${getAvatarColor(log.actorId)}`}>
                          <AvatarFallback className="text-xs bg-transparent font-medium">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div>
                          <p className="text-sm text-gray-800">
                            <span className="font-semibold text-gray-900">{userName}</span>
                            <span className="mx-1 text-gray-500">{desc.verb}</span>
                            {desc.showModule && log.module && (
                              <span className="font-semibold text-gray-900">{getModuleLabel(log.module)}</span>
                            )}
                            {desc.tail && <span className="text-gray-500"> {desc.tail}</span>}
                            {entityName && typeof entityName === "string" && (
                              <span className="ml-1 text-gray-500">
                                : <span className="font-semibold text-gray-900">{entityName}</span>
                              </span>
                            )}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5 font-medium">
                            <span>{timeString}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                            <span className="text-gray-400">{timeAgoStr}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${theme.badgeBg} ${theme.text}`}>
                          {theme.badgeText}
                        </span>
                      </div>
                    </div>

                    {log.description && (
                       <div className="p-3 bg-white/50 border-b border-gray-100/50">
                         <p className="text-sm text-gray-600 flex items-start gap-2">
                           <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                           {log.description}
                         </p>
                       </div>
                    )}

                    {(ip || browser) && (
                      <div className="px-4 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500 border-b border-gray-100/50 bg-white/40">
                        {ip && (
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Globe className="w-3 h-3 text-gray-400" /> {ip}
                          </span>
                        )}
                        {browser && <span>{browser}</span>}
                      </div>
                    )}

                    {changes.length > 0 && (
                      <div className="p-3 sm:p-4 bg-white/60">
                        <div className="rounded-lg border border-gray-200/60 overflow-x-auto custom-scrollbar">
                          <table className="w-full text-left text-sm whitespace-nowrap min-w-[450px]">
                            <thead className="bg-gray-50/80 text-[11px] uppercase tracking-wider text-gray-500">
                              <tr>
                                <th className="px-4 py-2.5 font-semibold w-1/4 border-b border-gray-200/60">Field Changed</th>
                                <th className="px-4 py-2.5 font-semibold w-2/5 border-b border-gray-200/60">Before</th>
                                <th className="px-4 py-2.5 font-semibold w-2/5 border-b border-gray-200/60">After</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100/60">
                              {changes.map((change, idx) => (
                                <tr key={idx} className="hover:bg-white transition-colors">
                                  <td className="px-4 py-2.5 font-medium text-gray-700 capitalize">
                                    {change.field}
                                  </td>
                                  <td className="px-4 py-2.5">
                                    {change.old === "Empty" ? (
                                      <span className="text-gray-400 italic text-xs">Empty</span>
                                    ) : (
                                      <span className="text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded font-mono text-[11px] inline-block max-w-[200px] overflow-hidden text-ellipsis">
                                        {change.old}
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-2.5">
                                    {change.new === "Empty" ? (
                                      <span className="text-gray-400 italic text-xs">Empty</span>
                                    ) : (
                                      <span className={`${theme.tableBadgeBg} px-1.5 py-0.5 rounded font-mono text-[11px] inline-block max-w-[200px] overflow-hidden text-ellipsis`}>
                                        {change.new}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    
                    {isDeleteAction && changes.length === 0 && !log.description && (
                      <div className="px-4 py-3 bg-rose-50/30 text-xs text-rose-600 font-medium italic border-t border-rose-100/50">
                        Record was removed from the system.
                      </div>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ActivityTimeline;

// import React from "react";
// import { format, parseISO, isValid } from "date-fns";
// import { FileText, CheckCircle2, XCircle, Paperclip, LogIn, LogOut, ArrowRight } from "lucide-react";
// import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
// import { cn } from "@/lib/utils";

// const STATUS_STYLES = {
//   active: { main: "bg-green-100 text-green-800 border-green-200", dot: "bg-green-800" },
//   inactive: { main: "bg-gray-100 text-gray-600 border-gray-200", dot: "bg-gray-600" },
//   completed: { main: "bg-emerald-100 text-emerald-800 border-emerald-200", dot: "bg-emerald-800" },
//   in_progress: { main: "bg-blue-100 text-blue-800 border-blue-200", dot: "bg-blue-800" },
//   pending: { main: "bg-orange-100 text-orange-800 border-orange-200", dot: "bg-orange-800" },
//   not_started: { main: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-700" },
//   cancelled: { main: "bg-red-100 text-red-800 border-red-200", dot: "bg-red-800" },
//   default: { main: "bg-gray-50 text-gray-800 border-gray-200", dot: "bg-gray-800" },
// };

// const StatusChip = ({ status }) => {
//   const key = String(status || "").toLowerCase().trim().replace(/\s+/g, "_");
//   const style = STATUS_STYLES[key] || STATUS_STYLES.default;
//   const label = String(status || "Unknown").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

//   return (
//     <span className={cn("inline-flex items-center justify-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium", style.main)}>
//       <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
//       {label}
//     </span>
//   );
// };

// const resolveProfile = (profile) => {
//   if (!profile) return null;
//   if (/^https?:\/\//.test(profile)) return profile;
//   const origin = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/api\/v\d+\/?$/, "");
//   return `${origin}${profile}`;
// };

// const UserAvatar = ({ name, profile }) => (
//   <Avatar size="sm" className="border">
//     <AvatarImage src={resolveProfile(profile) || ""} alt={name} />
//     <AvatarFallback className="bg-accent text-[11px] font-bold text-primary">
//       {name?.charAt(0)?.toUpperCase() || "U"}
//     </AvatarFallback>
//   </Avatar>
// );

// const camelToLabel = (str = "") =>
//   str.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();

// const formatValue = (val) => {
//   if (val === null || val === undefined || val === "") return "Empty";
//   if (Array.isArray(val)) return `${val.length}`;
//   if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}/.test(val)) {
//     const date = parseISO(val);
//     if (isValid(date)) return format(date, "dd/MM/yyyy");
//   }
//   return String(val);
// };

// const hasValue = (val) => val !== null && val !== undefined && val !== "" && !(Array.isArray(val) && val.length === 0);

// const getIcon = (activity) => {
//   const statusChange = activity.changes.find((c) => c.field === "status");
//   if (activity.action.includes("Signed In")) return { Icon: LogIn, bg: "bg-violet-500" };
//   if (activity.action.includes("Signed Out")) return { Icon: LogOut, bg: "bg-slate-500" };
//   if (activity.action.includes("Deleted") || statusChange?.new === "cancelled") return { Icon: XCircle, bg: "bg-red-500" };
//   if (statusChange?.new === "completed") return { Icon: CheckCircle2, bg: "bg-green-500" };
//   if (activity.changes.some((c) => c.field === "attachments")) return { Icon: Paperclip, bg: "bg-amber-500" };
//   return { Icon: FileText, bg: "bg-blue-500" };
// };

// const TimelineRow = ({ activity, isLast, children }) => {
//   const date = parseISO(activity.createdAt);
//   const { Icon, bg } = getIcon(activity);

//   return (
//     <div className="flex w-full gap-4">
//       <div className="flex w-16 shrink-0 flex-col items-center pt-1 text-right md:w-32 md:items-end">
//         <span className="text-[10px] font-semibold text-gray-500 md:text-xs">{isValid(date) ? format(date, "dd/MM/yyyy") : ""}</span>
//         <span className="text-[10px] text-gray-400 md:text-xs">{isValid(date) ? format(date, "hh:mm a") : ""}</span>
//       </div>

//       <div className="relative flex w-8 shrink-0 flex-col items-center">
//         {!isLast && <div className="absolute bottom-[-20px] top-8 w-0.5 bg-gray-200" />}
//         <div className={cn("z-10 flex h-7 w-7 items-center justify-center rounded-full text-white shadow-sm md:h-8 md:w-8", bg)}>
//           <Icon size={15} />
//         </div>
//       </div>

//       <div className="min-w-0 flex-1 pb-6 md:pb-8">
//         <div className="mb-2 flex items-center gap-2 pt-1 md:mb-3">
//           <UserAvatar name={activity.user?.name} profile={activity.user?.profile} />
//           <span className="truncate text-xs font-semibold text-gray-800 md:text-sm">{activity.user?.name || "Unknown User"}</span>
//           <span className="truncate text-xs text-gray-500 md:text-sm">{activity.action}</span>
//         </div>
//         {children}
//       </div>
//     </div>
//   );
// };

// const CreationTable = ({ activity, isLast }) => {
//   const changes = activity.changes.filter((c) => !["id", "_id"].includes(c.field.toLowerCase()) && !c.field.endsWith("Id"));

//   return (
//     <TimelineRow activity={activity} isLast={isLast}>
//       <div className="overflow-x-auto rounded-lg border shadow-sm">
//         <table className="w-full min-w-max text-left text-xs md:text-sm">
//           <thead className="bg-gray-100 text-[10px] font-bold capitalize">
//             <tr>
//               {changes.map((change) => (
//                 <th key={change.field} className="whitespace-nowrap border-b px-4 py-3">{camelToLabel(change.field)}</th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             <tr className="hover:bg-gray-50">
//               {changes.map((change) => (
//                 <td key={change.field} className="whitespace-nowrap px-4 py-3">
//                   {change.field === "status" ? <StatusChip status={change.new} /> : formatValue(change.new)}
//                 </td>
//               ))}
//             </tr>
//           </tbody>
//         </table>
//       </div>
//     </TimelineRow>
//   );
// };

// const ValueView = ({ field, value, old = false }) => {
//   if (field === "status") {
//     return (
//       <div className={old ? "origin-left scale-90 line-through decoration-red-400 opacity-60" : ""}>
//         <StatusChip status={value} />
//       </div>
//     );
//   }
//   if (old) {
//     return <span className="truncate text-red-400 line-through decoration-red-400/50">{formatValue(value)}</span>;
//   }
//   return <span className="break-words font-medium text-gray-900">{formatValue(value)}</span>;
// };

// const ChangeCard = ({ change, entityName }) => {
//   const hasOld = hasValue(change.old);
//   const hasNew = hasValue(change.new);
//   const isRemoved = hasOld && !hasNew;

//   return (
//     <div className={cn("relative rounded-md border-l-4 bg-gray-50 p-2 text-xs shadow-sm md:p-3 md:text-sm", isRemoved ? "border-red-500" : "border-gray-300")}>
//       <div className="flex flex-col gap-1">
//         {entityName && <span className="text-xs font-semibold uppercase text-primary">• {entityName}</span>}
//         <span className="text-xs text-gray-400">{camelToLabel(change.field)}</span>

//         <div className="mt-1 flex flex-col gap-1 text-gray-700 md:flex-row md:items-center md:gap-2">
//           {hasOld && <ValueView field={change.field} value={change.old} old />}
//           {hasOld && hasNew && <ArrowRight size={14} className="mx-1 shrink-0 rotate-90 text-gray-400 md:rotate-0" />}
//           {hasNew && <ValueView field={change.field} value={change.new} />}
//         </div>
//       </div>
//     </div>
//   );
// };

// const ActivityItem = ({ activity, isLast }) => {
//   const visibleChanges = activity.changes.filter((c) => c.field !== "updatedAt");

//   return (
//     <TimelineRow activity={activity} isLast={isLast}>
//       {visibleChanges.length === 0 ? (
//         <div className="rounded-md border-l-4 border-gray-300 bg-gray-50 p-2 text-xs shadow-sm md:p-3 md:text-sm">
//           <span className="text-gray-700">
//             From <span className="font-mono text-xs">{activity.ipAddress}</span> using {activity.device}
//           </span>
//         </div>
//       ) : (
//         <div className="flex flex-col gap-2 md:gap-3">
//           {visibleChanges.map((change) => (
//             <ChangeCard key={change.field} change={change} entityName={activity.entityName} />
//           ))}
//         </div>
//       )}
//     </TimelineRow>
//   );
// };

// const ActivityTimeline = ({ activities }) =>
//   activities.map((activity, index) => {
//     const isLast = index === activities.length - 1;
//     return activity.action.includes("Created") ? (
//       <CreationTable key={activity.id} activity={activity} isLast={isLast} />
//     ) : (
//       <ActivityItem key={activity.id} activity={activity} isLast={isLast} />
//     );
//   });

// export default ActivityTimeline;