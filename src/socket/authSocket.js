import { io } from "socket.io-client";

let SOCKET_URL = import.meta.env.VITE_DEV_AUTH_BASE_URL
if (import.meta.env.VITE_APP_DEV === 'development') {
  SOCKET_URL = import.meta.env.VITE_AUTH_BASE_URL
}

// Token is read at connect time, not import time: on the login page there is
// no token yet, and a value captured at module load would stay null forever.
const authSocket = io(SOCKET_URL, {
  transports: ["websocket"],
  autoConnect: true,
  auth: (cb) => cb({ token: localStorage.getItem("accessToken") }),
});

// Joins this socket to the logged-in user's private room on the server.
export const authenticateAuthSocket = () => {
  const token = localStorage.getItem("accessToken");
  if (token && authSocket.connected) authSocket.emit("authenticate", { token });
};

if (typeof window !== "undefined") {
  window.authSocket = authSocket;
}

export default authSocket;