import { io } from "socket.io-client";

let SOCKET_URL = import.meta.env.VITE_MODULE_BASE_URL

const socket = io(SOCKET_URL, {
  // path: `/socket.io`, 
  transports: ["websocket"],
  autoConnect: false,
  auth: (cb) => cb({ token: localStorage.getItem("accessToken") }),
});

export default socket;