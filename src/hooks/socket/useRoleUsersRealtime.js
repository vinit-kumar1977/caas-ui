import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useAuthSocketListner from "@/lib/useAuthSocketListner";

const DEBOUNCE_MS = 300;
const ENTITIES = ["user", "role", "userrole"];

const normalize = (entity) => String(entity || "").toLowerCase().replace(/[-_\s]/g, "");
const useRoleUsersRealtime = () => {
  const queryClient = useQueryClient();
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handler = useCallback(
    (payload) => {
      let data = payload;
      if (typeof payload === "string") {
        try {
          data = JSON.parse(payload);
        } catch {
          return;
        }
      }
      if (!ENTITIES.includes(normalize(data?.entity))) return;
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["role-users"] });
      }, DEBOUNCE_MS);
    },
    [queryClient]
  );

  useAuthSocketListner("data-change", handler);
};

export default useRoleUsersRealtime;