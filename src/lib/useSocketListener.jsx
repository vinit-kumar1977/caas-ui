import socket from "@/socket/socket";
import { useEffect, useRef } from "react";

const useSocketListener = (eventName, callback) => {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });
  useEffect(() => {
    if (!eventName) return;
    const handler = (...args) => {
      if (typeof callbackRef.current === "function") callbackRef.current(...args);
    };

    socket.on(eventName, handler);

    return () => {
      socket.off(eventName, handler);
    };
  }, [eventName]);
};

export default useSocketListener;