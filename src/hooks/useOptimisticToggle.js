import { useCallback, useEffect, useId, useRef, useSyncExternalStore } from "react";
const EMPTY = Object.freeze({ held: null, saving: false });
const entries = new Map(); 
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const read = (key) => entries.get(key) ?? EMPTY;
const write = (key, patch) => {
  const current = read(key);
  const next = { ...current, ...patch };
  if (current.held === next.held && current.saving === next.saving) return;
  if (!next.held && !next.saving) entries.delete(key);
  else entries.set(key, next);
  listeners.forEach((listener) => listener());
};

export const useOptimisticToggle = ({ value, onCommit, holdMs = 5000, toggleKey }) => {
  const autoKey = useId();
  const key = toggleKey ?? autoKey;
  const hasSharedKey = toggleKey !== undefined && toggleKey !== null;

  const entry = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);
  const valueRef = useRef(value);
  const onCommitRef = useRef(onCommit);
  valueRef.current = value;
  onCommitRef.current = onCommit;
  useEffect(
    () => () => {
      if (!hasSharedKey) {
        const e = entries.get(key);
        if (e && !e.saving) {
          entries.delete(key);
        }
      }
    },
    [key, hasSharedKey]
  );
  useEffect(() => {
    if (!entry.held || entry.saving) return;
    if (Object.is(value, entry.held.value) || !Object.is(value, entry.held.from)) {
      write(key, { held: null });
    }
  }, [value, entry, key]);

  useEffect(() => {
    if (!entry.held || entry.saving) return undefined;
    const t = setTimeout(() => write(key, { held: null }), holdMs);
    return () => clearTimeout(t);
  }, [entry, key, holdMs]);

  const commit = useCallback(
    async (next, payload = next) => {
      const current = read(key);
      if (current.saving || current.held) return;
      write(key, { held: { value: next, from: valueRef.current }, saving: true });
      try {
        await onCommitRef.current(payload);
      } catch {
        write(key, { held: null }); 
      } finally {
        write(key, { saving: false });
      }
    },
    [key]
  );

  return {
    value: entry.held ? entry.held.value : value,
    saving: entry.saving,
    busy: entry.saving || !!entry.held,
    commit,
  };
};