import { getApp, getApps, initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export async function getPushToken() {
  try {
    if (!firebaseConfig.apiKey || !import.meta.env.VITE_FIREBASE_VAPID_KEY) {
      console.warn("[FCM] VITE_FIREBASE_* env missing - .env check karo aur dev server restart karo");
      return null;
    }
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !(await isSupported())) {
      console.warn("[FCM] is browser me push supported nahi hai");
      return null;
    }

    const permission =
      Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (permission !== "granted") {
      console.warn("[FCM] notification permission:", permission);
      return null;
    }

    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    return await getToken(getMessaging(app), {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });
  } catch (error) {
    console.error("[FCM] getPushToken failed", error);
    return null;
  }
}

export async function listenForeground(callback) {
  try {
    if (!(await isSupported())) return () => {};
    return onMessage(getMessaging(app), callback);
  } catch (error) {
    console.error("[FCM] listenForeground failed", error);
    return () => {};
  }
}