import authSocket, { authenticateAuthSocket } from "@/socket/authSocket";
import { useEffect } from "react";
import { useSelector } from "react-redux";

const useAuthSocketConnection = () => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const activeTenantId = useSelector((state) => state.auth.activeTenantId);

  useEffect(() => {
    if (!isAuthenticated) {
      authSocket.disconnect();
      return;
    }
    const productId = "";
    const join = () => {
      console.log("Socket connected auth:", authSocket.id);
      authSocket.emit("join-tenant-auth", { tenantId: activeTenantId, productId });
    };
    const onDisconnect = () => console.log("Auth socket disconnected");

    authSocket.on("connect", join);
    authSocket.on("disconnect", onDisconnect);

    if (authSocket.connected) join();
    else authSocket.connect();

    const onConnect = () => {
      // private room -> receives "session-revoked"
      authenticateAuthSocket();

      const tenantId = localStorage.getItem("activeTenantId");
      if (tenantId && tenantId !== "null" && tenantId !== "undefined") {
        authSocket.emit("join-tenant-auth", { tenantId, productId: "" });
      }
    };

    authSocket.on("connect", onConnect);
    if (authSocket.connected) onConnect();
    else authSocket.connect();

    return () => {
      authSocket.off("connect", onConnect);
    };
  }, [isAuthenticated]);
};

export default useAuthSocketConnection;