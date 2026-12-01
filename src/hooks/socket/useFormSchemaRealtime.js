import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import socket from "@/socket/socket";
import useSocketListener from "@/lib/useSocketListener";

const DEBOUNCE_MS = 300;
const SCHEMA_ENTITIES = [
  "field_options",
  "field",
  "form",
  "section",
  "tab",
  "layout",
  "field_relationship",
  "field_dependency",
];
const isStructuredKey = (key) =>
  typeof key === "string" && key.startsWith("forms/") && key.endsWith("/structured");

const useFormSchemaRealtime = (formId) => {
  const queryClient = useQueryClient();
  const timerRef = useRef(null);

  const refreshSchema = useCallback(() => {
    if (!formId) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      queryClient.invalidateQueries({
        predicate: (query) => isStructuredKey(query.queryKey?.[0]),
      });
    }, DEBOUNCE_MS);
  }, [formId, queryClient]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useSocketListener("data-change", (payload) => {
    let data = payload;
    if (typeof payload === "string") {
      try {
        data = JSON.parse(payload);
      } catch {
        return;
      }
    }
    if (!SCHEMA_ENTITIES.includes(data?.entity)) return;
    if (data.formId && data.formId !== formId) return;
    refreshSchema();
  });

  useEffect(() => {
    socket.on("connect", refreshSchema);
    return () => socket.off("connect", refreshSchema);
  }, [refreshSchema]);
};

export default useFormSchemaRealtime;