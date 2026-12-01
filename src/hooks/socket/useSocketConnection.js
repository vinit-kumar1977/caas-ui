import { useEffect } from "react";
import { useSelector } from "react-redux";
import socket from "@/socket/socket";
const useSocketConnection = () => {
  const activeTenantId = useSelector((state) => state.auth.activeTenantId);
  useEffect(() => {
    if (!activeTenantId) return undefined;
    const productId = "";
    const join = () => {
      socket.emit("join-tenant", { tenantId: activeTenantId, productId });
    };
    const onDisconnect = () => console.log("Socket disconnected");
    socket.on("connect", join);
    socket.on("disconnect", onDisconnect);

    if (socket.connected) join();
    else socket.connect();

    return () => {
      socket.off("connect", join);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, [activeTenantId]);
};

export default useSocketConnection;