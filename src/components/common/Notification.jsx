import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Bell, BellRing, Ban, BadgeCheck, CheckCircle2, ClipboardCheck, ListTodo,
    Send, Undo2, XCircle, Briefcase, FolderPlus, Circle, CheckCheck,
} from "lucide-react";
import Offcanvas from "./Offcanvas";
// NOTE: apne project ke hisaab se paths adjust kar lena
import api from "@/services/api";
import { NOTIFICATION_EVENT } from "@/hooks/usePushNotifications";
import { NOTIFICATIONS_CHANGED_EVENT } from "@/hooks/useUnreadCount";

const PENDING_APPROVALS_PATH = "/pending-approvals";
const PAGE_SIZE = 15;
const TYPE_META = {
    APPROVAL_REQUESTED: { icon: ClipboardCheck, color: "bg-amber-100 text-amber-600" },
    APPROVAL_SUBMITTED: { icon: Send, color: "bg-blue-100 text-blue-600" },
    APPROVAL_APPROVED: { icon: CheckCircle2, color: "bg-green-100 text-green-600" },
    APPROVAL_COMPLETED: { icon: BadgeCheck, color: "bg-green-100 text-green-600" },
    APPROVAL_REJECTED: { icon: XCircle, color: "bg-red-100 text-red-600" },
    APPROVAL_RETURNED: { icon: Undo2, color: "bg-orange-100 text-orange-600" },
    APPROVAL_CANCELLED: { icon: Ban, color: "bg-slate-100 text-slate-500" },
    APPROVAL_REMINDER: { icon: BellRing, color: "bg-purple-100 text-purple-600" },
    TASK_ASSIGNED: { icon: ListTodo, color: "bg-indigo-100 text-indigo-600" },
    TASK_UPDATED: { icon: ListTodo, color: "bg-indigo-100 text-indigo-600" },
    PROJECT_CREATED: { icon: FolderPlus, color: "bg-cyan-100 text-cyan-600" },
    PROJECT_ASSIGNED: { icon: Briefcase, color: "bg-teal-100 text-teal-600" },
    PROJECT_UPDATED: { icon: Briefcase, color: "bg-cyan-100 text-cyan-600" },
};
const DEFAULT_META = { icon: Bell, color: "bg-slate-100 text-slate-500" };

/* ---------- helpers ---------- */
const unwrap = (res) => {
    const body = res?.data ?? res;
    return body?.data ?? body;
};

const timeAgo = (iso) => {
    const diff = Math.max(0, Date.now() - new Date(iso).getTime());
    const m = Math.floor(diff / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m} min${m > 1 ? "s" : ""} ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
    const d = Math.floor(h / 24);
    return `${d} day${d > 1 ? "s" : ""} ago`;
};

const fullDate = (iso) =>
    new Date(iso).toLocaleString("en-IN", {
        weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
    });

const NotificationCard = ({ notification, onClick }) => {
    const { title, message, createdAt, type, isRead } = notification;
    const { icon: Icon, color } = TYPE_META[type] ?? DEFAULT_META;

    return (
        <div
            onClick={onClick}
            title={fullDate(createdAt)}
            className={`group flex items-start gap-2 p-1 m-0.5 rounded border border-gray-200 cursor-pointer
        transition-all duration-200 hover:border-gray-300 hover:bg-gray-50
        ${!isRead ? "bg-blue-50/60" : "bg-white"}`}
        >
            <div className={`flex h-6 w-6 shrink-0 self-center items-center justify-center rounded-full ${color}`}>
                <Icon size={12} />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                    <h6 className="truncate text-[10px] text-gray-800 font-semibold">{title}</h6>
                    <span className="shrink-0 text-[10px] text-gray-400">{timeAgo(createdAt)}</span>
                </div>
                <p title={message} className="mt-0 text-[11px] leading-4 text-gray-500 line-clamp-1">
                    {message}
                </p>
            </div>

            {!isRead && <Circle size={7} fill="currentColor" className="mt-1 shrink-0 text-blue-500" />}
        </div>
    );
};

const Tabs = ({ activeTab, onChange, counts }) => {
    const tabs = [
        { label: "All", value: "all" },
        { label: "Unread", value: "unread" },
    ];

    return (
        <div className="flex items-center gap-2 px-1">
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    onClick={() => onChange(tab.value)}
                    className={`relative flex items-center gap-1.5 py-0 text-[10px] font-medium transition-colors ${
                        activeTab === tab.value ? "text-blue-600" : "text-gray-500 hover:text-gray-800"
                    }`}
                >
                    {tab.label}
                    {counts[tab.value] != null && (
                        <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                activeTab === tab.value ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-500"
                            }`}
                        >
                            {counts[tab.value]}
                        </span>
                    )}
                    {activeTab === tab.value && (
                        <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-blue-600" />
                    )}
                </button>
            ))}
        </div>
    );
};

const EmptyNotifications = ({ activeTab }) => (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <Bell size={28} strokeWidth={1.5} className="text-gray-400" />
        </div>
        <p className="mt-1 max-w-[220px] text-xs leading-5 text-gray-400">
            {activeTab === "unread"
                ? "You don't have any unread notifications."
                : "When you receive notifications, they will appear here."}
        </p>
    </div>
);

/* ---------- main component ---------- */
const Notification = ({ isOpen, onClose }) => {
    const navigate = useNavigate();

    const [tab, setTab] = useState("all");
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const reqId = useRef(0);

    const notifyChanged = (detail) =>
        window.dispatchEvent(new CustomEvent(NOTIFICATIONS_CHANGED_EVENT, { detail }));

    /* ----- fetch list + unread count ----- */
    const load = useCallback(
        async (nextPage = 1, nextTab = tab) => {
            const id = ++reqId.current;
            setLoading(true);
            setError(null);
            try {
                const [listRes, countRes] = await Promise.all([
                    api.get("/notifications", {
                        params: { page: nextPage, limit: PAGE_SIZE, unread: nextTab === "unread" },
                    }),
                    api.get("/notifications/unread-count"),
                ]);
                if (id !== reqId.current) return;

                const data = unwrap(listRes);
                const rows = data?.items ?? [];
                setItems((prev) => (nextPage === 1 ? rows : [...prev, ...rows]));
                setTotal(Number(data?.total ?? rows.length));
                setPage(nextPage);
                setUnreadCount(Number(unwrap(countRes)?.count ?? 0));
            } catch (e) {
                if (id !== reqId.current) return;
                console.error("[notifications] load failed", e);
                setError("Notifications load nahi ho paye.");
            } finally {
                if (id === reqId.current) setLoading(false);
            }
        },
        [tab]
    );

    useEffect(() => {
        if (isOpen) {
            Promise.resolve().then(() => load(1, tab));
        }
    }, [isOpen, tab, load]);

    /* ----- realtime updates ----- */
    useEffect(() => {
        const onPush = (e) => {
            const payload = e?.detail;
            if (!payload) return;
            const newNotif = payload.notification ?? payload.data ?? payload;
            if (!newNotif || typeof newNotif !== "object") return;

            const normalized = {
                id: newNotif.id ?? newNotif._id ?? Date.now(),
                title: newNotif.title ?? "New Notification",
                message: newNotif.message ?? newNotif.body ?? "",
                type: newNotif.type ?? "DEFAULT",
                createdAt: newNotif.createdAt ?? new Date().toISOString(),
                isRead: Boolean(newNotif.isRead),
                ...newNotif,
            };

            setItems((prev) => {
                if (prev.some((item) => item.id === normalized.id)) {
                    return prev.map((item) => (item.id === normalized.id ? { ...item, ...normalized } : item));
                }
                return [normalized, ...prev];
            });
            setUnreadCount((c) => c + 1);
            setTotal((t) => t + 1);
        };

        const onUpdated = (e) => {
            const updated = e?.detail;
            if (!updated) return;
            const targetId = updated.id ?? updated._id;
            if (!targetId) return;
            setItems((prev) =>
                tab === "unread" && updated.isRead
                    ? prev.filter((item) => item.id !== targetId)
                    : prev.map((item) => (item.id === targetId ? { ...item, ...updated } : item))
            );
        };

        window.addEventListener(NOTIFICATION_EVENT, onPush);
        window.addEventListener("app:notification-updated", onUpdated);
        return () => {
            window.removeEventListener(NOTIFICATION_EVENT, onPush);
            window.removeEventListener("app:notification-updated", onUpdated);
        };
    }, [tab]);

    /* ----- actions ----- */
    const markRead = async (notif) => {
        if (notif.isRead) return;
        setItems((prev) =>
            tab === "unread"
                ? prev.filter((n) => n.id !== notif.id)
                : prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        const nextCount = Math.max(0, unreadCount - 1);
        setUnreadCount(nextCount);
        if (tab === "unread") setTotal((t) => Math.max(0, t - 1));
        try {
            await api.patch(`/notifications/${notif.id}/read`);
            notifyChanged({ count: nextCount });
        } catch (e) {
            console.warn("[notifications] markRead failed", e);
            load(1, tab);
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch("/notifications/read-all");
            setItems((prev) => (tab === "unread" ? [] : prev.map((n) => ({ ...n, isRead: true }))));
            if (tab === "unread") setTotal(0);
            setUnreadCount(0);
            notifyChanged({ count: 0 });
        } catch (e) {
            console.error("[notifications] markAllRead failed", e);
        }
    };

    const handleNotificationClick = (notif) => {
        markRead(notif);
        // Approval wali notification pe click karne par approvals page khul jaye
        if (notif.type === "APPROVAL_REQUESTED" || notif.type === "APPROVAL_REMINDER") {
            onClose();
            navigate(PENDING_APPROVALS_PATH);
        }
    };

    /* ----- infinite scroll ----- */
    const hasMore = items.length < total;
    const onScroll = (e) => {
        const el = e.currentTarget;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 80 && hasMore && !loading && !error) {
            load(page + 1, tab);
        }
    };

    const counts = { all: tab === "all" ? total : null, unread: unreadCount };

    return (
        <Offcanvas title="Notifications" open={isOpen} onClose={onClose} width="25%" side="right">
            <div className="flex h-full min-h-0 flex-col bg-white">
                <div className="flex items-center justify-between border-b border-gray-200 px-2">
                    <Tabs activeTab={tab} onChange={setTab} counts={counts} />
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={markAllRead}
                            className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-blue-600 hover:text-blue-700"
                        >
                            <CheckCheck size={13} />
                            Mark all as read
                        </button>
                    )}
                </div>

                <div className="flex flex-1 min-h-0 flex-col overflow-y-auto" onScroll={onScroll}>
                    {error && (
                        <div className="py-8 text-center text-xs text-red-500">
                            {error}{" "}
                            <button onClick={() => load(1, tab)} className="underline font-semibold">
                                Retry
                            </button>
                        </div>
                    )}

                    {!error && !loading && items.length === 0 && <EmptyNotifications activeTab={tab} />}

                    {items.map((notif) => (
                        <NotificationCard
                            key={notif.id}
                            notification={notif}
                            onClick={() => handleNotificationClick(notif)}
                        />
                    ))}

                    {loading && <div className="py-4 text-center text-[11px] text-gray-400">Loading...</div>}

                    {!loading && !error && hasMore && (
                        <div className="py-3 text-center">
                            <button
                                onClick={() => load(page + 1, tab)}
                                className="text-[11px] font-semibold text-blue-600 hover:underline"
                            >
                                Load more
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </Offcanvas>
    );
};

export default Notification;
