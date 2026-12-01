import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useSocketListener from "@/lib/useSocketListener";

const DEBOUNCE_MS = 300;

const normalize = (entity) => String(entity || "").toLowerCase().replace(/[-_\s]/g, "");
const isRecordEntity = (entity) => normalize(entity).includes("record");
const isFieldEntity = (entity) =>
  ["field", "fieldoptions", "fieldrelationship", "fielddependency"].includes(normalize(entity));

const isString = (k) => typeof k === "string";

const isRecordOptionKey = (queryKey) =>
  isString(queryKey?.[0]) &&
  queryKey[0].startsWith("form-records/") &&
  queryKey[0].endsWith("/list");
const isFieldDetailKey = (queryKey) => queryKey?.[0] === "fields";

const useRelationshipRealtime = () => {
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
      const recordChange = isRecordEntity(data?.entity);
      const fieldChange = isFieldEntity(data?.entity);
      if (!recordChange && !fieldChange) return;

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (recordChange) {
          queryClient.invalidateQueries({
            predicate: (query) => isRecordOptionKey(query.queryKey),
          });
        }
        if (fieldChange) {
          queryClient.invalidateQueries({
            predicate: (query) => isFieldDetailKey(query.queryKey),
          });
        }
      }, DEBOUNCE_MS);
    },
    [queryClient]
  );

  useSocketListener("data-change", handler);
};

export default useRelationshipRealtime;