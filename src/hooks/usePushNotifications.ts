import { useEffect, useRef } from "react";
import api from "../services/api"; // NOTE: agar tumhare api.js me named export hai to { api } karo
import { getPushToken, listenForeground } from "../lib/firebase";

const TOKEN_KEY = "fcm_token";

export const NOTIFICATION_EVENT = "app:notification";

export async function unregisterPushToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  try {
    await api.delete("/device-token/", { data: { token } });
  } catch (error) {
    console.warn("[FCM] unregister failed", error);
  }
  localStorage.removeItem(TOKEN_KEY);
}

export default function usePushNotifications(onForegroundMessage) {
  const handlerRef = useRef(onForegroundMessage);
  handlerRef.current = onForegroundMessage;

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    (async () => {
      const token = await getPushToken();
      if (!token || cancelled) return;
      console.log("[FCM] token:", token);

      try {
        await api.post("/device-token/", {
          token,
          platform: "web",
          deviceName: navigator.userAgent.slice(0, 100),
        });
        localStorage.setItem(TOKEN_KEY, token);
      } catch (error) {
        console.error("[FCM] token register failed", error);
        return;
      }

      unsubscribe = await listenForeground((payload) => {
        console.log("[FCM] foreground message", payload);
        window.dispatchEvent(new CustomEvent(NOTIFICATION_EVENT, { detail: payload }));
        handlerRef.current?.(payload);
      });
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);
}