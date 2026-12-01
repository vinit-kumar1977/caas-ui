import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { NOTIFICATION_EVENT } from "./usePushNotifications";
import useAuthSocketListner from "../lib/useAuthSocketListner";
import { notify } from "../components/Notify";

export const NOTIFICATIONS_CHANGED_EVENT = "app:notifications-changed";

export default function useUnreadCount() {
  const [count, setCount] = useState(0);

  // Initial fetch for unread count
  const refetch = useCallback(async () => {
    try {
      const res = await api.get("/notifications/unread-count");
      const body = res?.data ?? res;
      setCount(Number(body?.data?.count ?? body?.count ?? 0));
    } catch (error) {
      console.warn("[notifications] unread-count failed", error);
    }
  }, []);

  // Handle incoming realtime notification via socket (no client API call)
  const onNotificationCreated = useCallback((payload) => {
    let data = payload;
    if (typeof payload === "string") {
      try {
        data = JSON.parse(payload);
      } catch (err) {
        console.warn("[notifications] payload parse error", err);
      }
    }

    const notif = data?.notification ?? data?.data ?? data;

    // 1. Update unread count in real-time without fetching from server
    if (data?.unreadCount !== undefined) {
      setCount(Number(data.unreadCount));
    } else if (data?.count !== undefined) {
      setCount(Number(data.count));
    } else {
      setCount((prev) => prev + 1);
    }

    // 2. Dispatch custom event for Notification modal to add the item in realtime
    window.dispatchEvent(new CustomEvent(NOTIFICATION_EVENT, { detail: notif }));

    // 3. Show in-app toast notification
    const title = notif?.title || "New Notification";
    const message = notif?.message || notif?.body || "";
    notify({
      type: "info",
      message: title,
      description: message || undefined,
    });
  }, []);

  // Handle notification read or update via socket (no client API call)
  const onNotificationUpdated = useCallback((payload) => {
    let data = payload;
    if (typeof payload === "string") {
      try {
        data = JSON.parse(payload);
      } catch (err) {
        console.warn("[notifications] payload parse error", err);
      }
    }

    if (data?.unreadCount !== undefined) {
      setCount(Number(data.unreadCount));
    } else if (data?.isRead) {
      setCount((prev) => Math.max(0, prev - 1));
    }

    window.dispatchEvent(new CustomEvent("app:notification-updated", { detail: data }));
  }, []);

  // Listen to socket events from authSocket
  useAuthSocketListner("notification-created", onNotificationCreated);
  useAuthSocketListner("notification", onNotificationCreated);
  useAuthSocketListner("notification-updated", onNotificationUpdated);
  useAuthSocketListner("notification-read", onNotificationUpdated);

  useEffect(() => {
    // Initial fetch on mount
    Promise.resolve().then(refetch);

    // Listen to local notifications changed events (e.g. from modal read actions)
    const handleNotificationsChanged = (e) => {
      if (e?.detail?.count !== undefined) {
        setCount(Number(e.detail.count));
      } else {
        refetch();
      }
    };

    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, handleNotificationsChanged);
    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, handleNotificationsChanged);
    };
  }, [refetch]);

  // Dev helper: test real-time notification easily from browser console
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.triggerTestNotification = (custom = {}) => {
        onNotificationCreated({
          id: `test-${Date.now()}`,
          title: custom.title || "Real-time Notification",
          message: custom.message || "This is a real-time notification working without client-side API calls!",
          type: custom.type || "APPROVAL_REQUESTED",
          createdAt: new Date().toISOString(),
          isRead: false,
          ...custom,
        });
      };
    }
    return () => {
      if (typeof window !== "undefined") {
        delete window.triggerTestNotification;
      }
    };
  }, [onNotificationCreated]);

  return { count, refetch };
}
