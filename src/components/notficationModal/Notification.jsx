// import { useCallback, useEffect, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//     BellRing, Ban, BadgeCheck, CheckCircle2, ClipboardCheck, ListTodo, Send, Undo2, XCircle, Bell, Briefcase, FolderPlus,
// } from 'lucide-react';
// import api from '../../services/api';
// import { NOTIFICATION_EVENT } from '../../hooks/usePushNotifications';
// import { NOTIFICATIONS_CHANGED_EVENT } from '../../hooks/useUnreadCount';

// const PENDING_APPROVALS_PATH = '/pending-approvals';

// const PAGE_SIZE = 15;

// const TYPE_META = {
//     APPROVAL_REQUESTED: { icon: ClipboardCheck, bg: 'bg-amber-100 dark:bg-amber-500/20', fg: 'text-amber-600' },
//     APPROVAL_SUBMITTED: { icon: Send, bg: 'bg-blue-100 dark:bg-blue-500/20', fg: 'text-blue-600' },
//     APPROVAL_APPROVED: { icon: CheckCircle2, bg: 'bg-green-100 dark:bg-green-500/20', fg: 'text-green-600' },
//     APPROVAL_COMPLETED: { icon: BadgeCheck, bg: 'bg-green-100 dark:bg-green-500/20', fg: 'text-green-600' },
//     APPROVAL_REJECTED: { icon: XCircle, bg: 'bg-red-100 dark:bg-red-500/20', fg: 'text-red-600' },
//     APPROVAL_RETURNED: { icon: Undo2, bg: 'bg-orange-100 dark:bg-orange-500/20', fg: 'text-orange-600' },
//     APPROVAL_CANCELLED: { icon: Ban, bg: 'bg-slate-100 dark:bg-slate-700', fg: 'text-slate-500' },
//     APPROVAL_REMINDER: { icon: BellRing, bg: 'bg-purple-100 dark:bg-purple-500/20', fg: 'text-purple-600' },
//     TASK_ASSIGNED: { icon: ListTodo, bg: 'bg-indigo-100 dark:bg-indigo-500/20', fg: 'text-indigo-600' },
//     TASK_UPDATED: { icon: ListTodo, bg: 'bg-indigo-100 dark:bg-indigo-500/20', fg: 'text-indigo-600' },
//     PROJECT_CREATED: { icon: FolderPlus, bg: 'bg-cyan-100 dark:bg-cyan-500/20', fg: 'text-cyan-600' },
//     PROJECT_ASSIGNED: { icon: Briefcase, bg: 'bg-teal-100 dark:bg-teal-500/20', fg: 'text-teal-600' },
//     PROJECT_UPDATED: { icon: Briefcase, bg: 'bg-cyan-100 dark:bg-cyan-500/20', fg: 'text-cyan-600' },
// };
// const DEFAULT_META = { icon: Bell, bg: 'bg-slate-100 dark:bg-slate-700', fg: 'text-slate-500' };

// const unwrap = (res) => {
//     const body = res?.data ?? res;
//     return body?.data ?? body;
// };

// const timeAgo = (iso) => {
//     const diff = Math.max(0, Date.now() - new Date(iso).getTime());
//     const m = Math.floor(diff / 60000);
//     if (m < 1) return 'just now';
//     if (m < 60) return `${m} min${m > 1 ? 's' : ''} ago`;
//     const h = Math.floor(m / 60);
//     if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`;
//     const d = Math.floor(h / 24);
//     return `${d} day${d > 1 ? 's' : ''} ago`;
// };

// const fullDate = (iso) =>
//     new Date(iso).toLocaleString('en-IN', {
//         weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
//     });

// const Notification = ({ isOpen, onClose }) => {
//     const navigate = useNavigate();

//     const [tab, setTab] = useState('unread');
//     const [items, setItems] = useState([]);
//     const [total, setTotal] = useState(0);
//     const [page, setPage] = useState(1);
//     const [unreadCount, setUnreadCount] = useState(0);
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState(null);

//     const [selectedNotif, setSelectedNotif] = useState(null);
//     const [isInnerModalOpen, setIsInnerModalOpen] = useState(false);

//     const reqId = useRef(0);

//     const notifyChanged = (detail) => window.dispatchEvent(new CustomEvent(NOTIFICATIONS_CHANGED_EVENT, { detail }));

//     const load = useCallback(async (nextPage = 1, nextTab = tab) => {
//         const id = ++reqId.current;
//         setLoading(true);
//         setError(null);
//         try {
//             const [listRes, countRes] = await Promise.all([
//                 api.get('/notifications', {
//                     params: { page: nextPage, limit: PAGE_SIZE, unread: nextTab === 'unread' },
//                 }),
//                 api.get('/notifications/unread-count'),
//             ]);
//             if (id !== reqId.current) return;

//             const data = unwrap(listRes);
//             const rows = data?.items ?? [];
//             setItems((prev) => (nextPage === 1 ? rows : [...prev, ...rows]));
//             setTotal(Number(data?.total ?? rows.length));
//             setPage(nextPage);
//             setUnreadCount(Number(unwrap(countRes)?.count ?? 0));
//         } catch (e) {
//             if (id !== reqId.current) return;
//             console.error('[notifications] load failed', e);
//             setError('Notifications load nahi ho paye.');
//         } finally {
//             if (id === reqId.current) setLoading(false);
//         }
//     }, [tab]);

//     useEffect(() => {
//         if (isOpen) {
//             Promise.resolve().then(() => load(1, tab));
//         }
//     }, [isOpen, tab, load]);

//     // Realtime update: prepend new notification directly without client-side API fetch
//     useEffect(() => {
//         const onPush = (e) => {
//             const payload = e?.detail;
//             if (!payload) return;
//             const newNotif = payload.notification ?? payload.data ?? payload;
//             if (!newNotif || typeof newNotif !== 'object') return;

//             const normalized = {
//                 id: newNotif.id ?? newNotif._id ?? Date.now(),
//                 title: newNotif.title ?? 'New Notification',
//                 message: newNotif.message ?? newNotif.body ?? '',
//                 type: newNotif.type ?? 'DEFAULT',
//                 createdAt: newNotif.createdAt ?? new Date().toISOString(),
//                 isRead: Boolean(newNotif.isRead),
//                 ...newNotif,
//             };

//             setItems((prev) => {
//                 if (prev.some((item) => item.id === normalized.id)) {
//                     return prev.map((item) => (item.id === normalized.id ? { ...item, ...normalized } : item));
//                 }
//                 return [normalized, ...prev];
//             });

//             setUnreadCount((c) => c + 1);
//             setTotal((t) => t + 1);
//         };

//         const onUpdated = (e) => {
//             const updated = e?.detail;
//             if (!updated) return;
//             const targetId = updated.id ?? updated._id;
//             if (!targetId) return;
//             setItems((prev) =>
//                 tab === 'unread' && updated.isRead
//                     ? prev.filter((item) => item.id !== targetId)
//                     : prev.map((item) => (item.id === targetId ? { ...item, ...updated } : item))
//             );
//         };

//         window.addEventListener(NOTIFICATION_EVENT, onPush);
//         window.addEventListener('app:notification-updated', onUpdated);
//         return () => {
//             window.removeEventListener(NOTIFICATION_EVENT, onPush);
//             window.removeEventListener('app:notification-updated', onUpdated);
//         };
//     }, [tab]);

//     const markRead = async (notif) => {
//         if (notif.isRead) return;
//         setItems((prev) =>
//             tab === 'unread'
//                 ? prev.filter((n) => n.id !== notif.id)
//                 : prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)),
//         );
//         const nextCount = Math.max(0, unreadCount - 1);
//         setUnreadCount(nextCount);
//         if (tab === 'unread') setTotal((t) => Math.max(0, t - 1));
//         try {
//             await api.patch(`/notifications/${notif.id}/read`);
//             notifyChanged({ count: nextCount });
//         } catch (e) {
//             console.warn('[notifications] markRead failed', e);
//             load(1, tab);
//         }
//     };

//     const markAllRead = async () => {
//         try {
//             await api.patch('/notifications/read-all');
//             setItems((prev) => (tab === 'unread' ? [] : prev.map((n) => ({ ...n, isRead: true }))));
//             if (tab === 'unread') setTotal(0);
//             setUnreadCount(0);
//             notifyChanged({ count: 0 });
//         } catch (e) {
//             console.error('[notifications] markAllRead failed', e);
//         }
//     };

//     const handleOpenInnerModal = (notif) => {
//         setSelectedNotif(notif);
//         setIsInnerModalOpen(true);
//         markRead(notif);
//     };

//     const handleCloseInnerModal = (e) => {
//         e?.stopPropagation();
//         setIsInnerModalOpen(false);
//     };

//     const goToApprovals = (e) => {
//         handleCloseInnerModal(e);
//         onClose();
//         navigate(PENDING_APPROVALS_PATH);
//     };

//     const isApprovalAction = selectedNotif?.type === 'APPROVAL_REQUESTED' || selectedNotif?.type === 'APPROVAL_REMINDER';
//     const hasMore = items.length < total;

//     return (
//         <>
//             <div
//                 className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-all duration-300 ease-out ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
//                     }`}
//             >
//                 <div
//                     className="absolute inset-0 bg-slate-900/20 dark:bg-slate-900/60 backdrop-blur-sm"
//                     onClick={onClose}
//                 ></div>

//                 <div
//                     className={`relative bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden transform transition-all duration-300 ease-out border border-transparent dark:border-slate-800 ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
//                         }`}
//                 >
//                     <div className="p-6 pb-0 shrink-0">
//                         <div className="flex justify-between items-center mb-6">
//                             <h2 className="text-lg font-bold text-gray-900 dark:text-white">Your Notifications</h2>
//                             <div className="flex items-center gap-3">
//                                 {unreadCount > 0 && (
//                                     <button
//                                         onClick={markAllRead}
//                                         className="text-xs font-semibold text-primary hover:underline"
//                                     >
//                                         Mark all as read
//                                     </button>
//                                 )}
//                                 <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 bg-gray-100 dark:bg-slate-800 p-1.5 rounded-full transition-colors">
//                                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                                     </svg>
//                                 </button>
//                             </div>
//                         </div>

//                         <div className="flex items-center gap-6 border-b border-gray-100 dark:border-slate-800 mb-2">
//                             <div
//                                 onClick={() => setTab('unread')}
//                                 className={`flex items-center gap-2 pb-3 cursor-pointer transition-colors ${tab === 'unread'
//                                     ? 'border-b-2 border-primary'
//                                     : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
//                                     }`}
//                             >
//                                 <span className={`text-sm ${tab === 'unread' ? 'font-bold text-primary' : 'font-medium'}`}>Unread</span>
//                                 <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${tab === 'unread'
//                                     ? 'bg-primary text-white'
//                                     : 'border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400'
//                                     }`}>{unreadCount}</span>
//                             </div>
//                             <div
//                                 onClick={() => setTab('all')}
//                                 className={`flex items-center gap-2 pb-3 cursor-pointer transition-colors ${tab === 'all'
//                                     ? 'border-b-2 border-primary'
//                                     : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
//                                     }`}
//                             >
//                                 <span className={`text-sm ${tab === 'all' ? 'font-bold text-primary' : 'font-medium'}`}>All Updates</span>
//                                 {tab === 'all' && (
//                                     <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">{total}</span>
//                                 )}
//                             </div>
//                         </div>
//                     </div>

//                     <div className="overflow-y-auto flex-1 overflow-x-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
//                         <div className="divide-y divide-gray-100 dark:divide-slate-800 px-6 pb-6">
//                             {error && (
//                                 <div className="py-8 text-center text-sm text-red-500">
//                                     {error}{' '}
//                                     <button onClick={() => load(1, tab)} className="underline font-semibold">Retry</button>
//                                 </div>
//                             )}

//                             {!error && !loading && items.length === 0 && (
//                                 <div className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
//                                     {tab === 'unread' ? 'No unread notifications.' : 'No notifications yet.'}
//                                 </div>
//                             )}

//                             {items.map((notif) => {
//                                 const meta = TYPE_META[notif.type] ?? DEFAULT_META;
//                                 const Icon = meta.icon;
//                                 return (
//                                     <div
//                                         key={notif.id}
//                                         className="py-5 cursor-pointer group hover:bg-gray-50 dark:hover:bg-slate-800/50 -mx-6 px-6 transition-colors"
//                                         onClick={() => handleOpenInnerModal(notif)}
//                                     >
//                                         <div className="flex items-start gap-3">
//                                             <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center ${meta.bg}`}>
//                                                 <Icon className={`w-5 h-5 ${meta.fg}`} />
//                                             </div>
//                                             <div className="flex-1 min-w-0">
//                                                 <div className="flex justify-between items-start">
//                                                     <p className={`leading-tight pr-4 text-sm ${notif.isRead ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white font-bold'}`}>
//                                                         {notif.title}
//                                                     </p>
//                                                     <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
//                                                         <span className="text-gray-400 dark:text-gray-500 text-xs">{timeAgo(notif.createdAt)}</span>
//                                                         {!notif.isRead && <div className="w-2 h-2 bg-green-500 rounded-full"></div>}
//                                                     </div>
//                                                 </div>
//                                                 <p className="text-gray-700 dark:text-gray-300 mt-1 leading-relaxed text-sm break-words">
//                                                     {notif.message}
//                                                 </p>
//                                                 <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">{fullDate(notif.createdAt)}</p>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 );
//                             })}

//                             {loading && (
//                                 <div className="py-6 text-center text-sm text-gray-400 dark:text-gray-500">Loading...</div>
//                             )}

//                             {!loading && !error && hasMore && (
//                                 <div className="pt-4 text-center">
//                                     <button
//                                         onClick={() => load(page + 1, tab)}
//                                         className="text-sm font-semibold text-primary hover:underline"
//                                     >
//                                         Load more
//                                     </button>
//                                 </div>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             <div
//                 className={`fixed inset-0 z-[70] flex items-center justify-center p-4 transition-all duration-300 ease-in-out ${isInnerModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
//                     }`}
//             >
//                 <div className="absolute inset-0 bg-slate-900/40 dark:bg-slate-900/70 backdrop-blur-sm" onClick={handleCloseInnerModal}></div>

//                 <div
//                     className={`relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] shadow-2xl p-6 border border-gray-100 dark:border-slate-800 transform transition-all duration-300 ease-in-out ${isInnerModalOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
//                         }`}
//                 >
//                     {selectedNotif && (() => {
//                         const meta = TYPE_META[selectedNotif.type] ?? DEFAULT_META;
//                         const Icon = meta.icon;
//                         return (
//                             <div className="flex flex-col">
//                                 <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-4">Notification Detail</h3>
//                                 <div className="flex items-start gap-4 mb-6">
//                                     <div className={`w-14 h-14 rounded-full shrink-0 flex items-center justify-center ${meta.bg}`}>
//                                         <Icon className={`w-7 h-7 ${meta.fg}`} />
//                                     </div>
//                                     <div className="min-w-0">
//                                         <h4 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{selectedNotif.title}</h4>
//                                         <p className="text-gray-600 dark:text-gray-400 leading-snug mt-1 text-sm break-words">{selectedNotif.message}</p>
//                                         <p className="text-gray-400 dark:text-gray-500 text-xs mt-2">{fullDate(selectedNotif.createdAt)}</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-3">
//                                     {isApprovalAction && (
//                                         <button onClick={goToApprovals} className="flex-1 bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-xl font-bold text-base transition-colors">
//                                             Review
//                                         </button>
//                                     )}
//                                     <button onClick={handleCloseInnerModal} className="flex-1 bg-transparent border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-900 dark:text-white px-4 py-2.5 rounded-xl font-bold text-base transition-colors">
//                                         Close
//                                     </button>
//                                 </div>
//                             </div>
//                         );
//                     })()}
//                 </div>
//             </div>
//         </>
//     );
// };

// export default Notification;
