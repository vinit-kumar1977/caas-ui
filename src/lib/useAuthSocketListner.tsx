// import socket from "@/socket/socket";
import { useEffect } from "react";
import authSocket from '@/socket/authSocket'

const useAuthSocketListner = (eventName, callback) => {
  useEffect(() => {
    if (!eventName || typeof callback !== "function") return;

    authSocket.on(eventName, callback);

    return () => {
      authSocket.off(eventName, callback);
    };
  }, [eventName, callback]);
};

export default useAuthSocketListner;