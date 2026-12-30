import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import authSocket from "@/socket/authSocket";

/**
 * Live Activity Logs.
 *
 * The auth service emits "activity-created" the moment an activity row is saved
 * (any module: inventory, users, roles ...). The event carries no data on purpose -
 * we just refetch the "activity-logs" queries, so the current filters / search /
 * scroll position are kept and the normal permission-checked API stays the source of truth.
 *
 * Use it once, in the Activity Logs page.
 */
const useActivityRealtime = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer = null;

    // Several rows can arrive together (one request may write more than one): refetch once.
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
      }, 250);
    };

    // The tenant room is joined when the socket connects; join again here so a tenant switch,
    // a reconnect, or opening this page before the first connect still receives events.
    const joinTenantRoom = () => {
      const tenantId = localStorage.getItem("activeTenantId");
      if (tenantId && tenantId !== "null" && tenantId !== "undefined") {
        authSocket.emit("join-tenant-auth", { tenantId, productId: "" });
      }
    };

    const onConnect = () => {
      joinTenantRoom();
      refresh(); // catch anything written while the socket was disconnected
    };

    authSocket.on("activity-created", refresh);
    authSocket.on("connect", onConnect);

    if (authSocket.connected) joinTenantRoom();
    else if (localStorage.getItem("accessToken")) authSocket.connect();

    return () => {
      clearTimeout(timer);
      authSocket.off("activity-created", refresh);
      authSocket.off("connect", onConnect);
    };
  }, [queryClient]);
};

export default useActivityRealtime;