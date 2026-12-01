import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import moduleApi from "@/services/moduleApi";

const PLACEHOLDER = /\$\{([^}]+)\}/g;
const DEBOUNCE_MS = 300;

export const placeholdersOf = (sql) => {
  if (typeof sql !== "string") return [];
  return [...new Set([...sql.matchAll(PLACEHOLDER)].map((m) => m[1].trim()).filter(Boolean))];
};

const norm = (s) => String(s ?? "").trim().toLowerCase();

const isEmptyValue = (v) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

const toText = (v) => {
  if (Array.isArray(v)) return v.length ? toText(v[0]) : "";
  if (v && typeof v === "object") return toText(v.value ?? v.key ?? "");
  return v === undefined || v === null ? "" : String(v);
};

export default function useFieldSql({ fields, formApiRef }) {
  const [optionsByField, setOptionsByField] = useState({});
  const [loadingByField, setLoadingByField] = useState({});

  const fieldsRef = useRef(fields);
  fieldsRef.current = fields;

  const requestSeq = useRef({});
  const lastRequest = useRef({});
  const timers = useRef({});
  const searchHandlers = useRef({});
  const mountedFor = useRef("");

  const sqlFields = useMemo(
    () =>
      (fields || [])
        .filter((f) => f?.id && (f.config?.optionsSql || f.config?.defaultSql))
        .map((f) => ({
          name: f.name,
          id: f.id,
          label: f.label,
          hasOptions: Boolean(f.config?.optionsSql),
          hasDefault: Boolean(f.config?.defaultSql),
          optionDeps: placeholdersOf(f.config?.optionsSql),
          defaultDeps: placeholdersOf(f.config?.defaultSql),
        })),
    [fields]
  );
  const sqlFieldsRef = useRef(sqlFields);
  sqlFieldsRef.current = sqlFields;

  /** current form values keyed by the placeholder names used in the SQL */
  const valuesFor = useCallback((placeholders, ownField, search) => {
    const api = formApiRef?.current;
    const current = api?.getValues?.() || {};
    const out = {};
    placeholders.forEach((ph) => {
      const target = (fieldsRef.current || []).find(
        (f) => norm(f.label) === norm(ph) || norm(f.name) === norm(ph)
      );
      if (ownField && target && target.name === ownField.name) return; 
      out[ph] = target ? toText(current[target.name]) : "";
    });
    if (ownField && search !== undefined) out[ownField.label] = search;
    return out;
  }, [formApiRef]);

  const loadOptions = useCallback(async (field, search = "") => {
    const values = valuesFor(field.optionDeps, field, search);
    const signature = JSON.stringify([field.id, search, values]);
    if (lastRequest.current[`o:${field.name}`] === signature) return;
    lastRequest.current[`o:${field.name}`] = signature;

    const seq = (requestSeq.current[`o:${field.name}`] || 0) + 1;
    requestSeq.current[`o:${field.name}`] = seq;
    setLoadingByField((p) => ({ ...p, [field.name]: true }));
    try {
      const res = await moduleApi.post("/fields/sql/execute", {
        fieldId: field.id,
        kind: "options",
        values,
        search,
      });
      if (requestSeq.current[`o:${field.name}`] !== seq) return;
      const list = res?.data?.data?.options ?? [];
      setOptionsByField((p) => ({
        ...p,
        [field.name]: list.map((o) => ({ label: o.label, value: o.key })),
      }));
    } catch {
      lastRequest.current[`o:${field.name}`] = null;
      if (requestSeq.current[`o:${field.name}`] === seq) {
        setOptionsByField((p) => ({ ...p, [field.name]: [] }));
      }
    } finally {
      if (requestSeq.current[`o:${field.name}`] === seq) {
        setLoadingByField((p) => ({ ...p, [field.name]: false }));
      }
    }
  }, [valuesFor]);

  const applyDefault = useCallback(async (field, { onlyIfEmpty = false } = {}) => {
    const api = formApiRef?.current;
    if (!api) return;
    if (onlyIfEmpty && !isEmptyValue(api.getValues(field.name))) return;

    const values = valuesFor(field.defaultDeps, null);
    if (field.defaultDeps.some((ph) => values[ph] === "")) return;

    const signature = JSON.stringify([field.id, values]);
    if (lastRequest.current[`d:${field.name}`] === signature) return;
    lastRequest.current[`d:${field.name}`] = signature;

    const seq = (requestSeq.current[`d:${field.name}`] || 0) + 1;
    requestSeq.current[`d:${field.name}`] = seq;
    try {
      const res = await moduleApi.post("/fields/sql/execute", {
        fieldId: field.id,
        kind: "default",
        values,
      });
      if (requestSeq.current[`d:${field.name}`] !== seq) return;
      const value = res?.data?.data?.value;
      if (value === null || value === undefined) return;
      const target = (fieldsRef.current || []).find((f) => f.name === field.name);
      const next = target?.isMulti ? [value] : value;
      if (JSON.stringify(api.getValues(field.name)) === JSON.stringify(next)) return;
      api.setValue(field.name, next, { shouldDirty: true, shouldValidate: true });
    } catch {
      lastRequest.current[`d:${field.name}`] = null;
    }
  }, [formApiRef, valuesFor]);

  const structureKey = sqlFields.map((f) => `${f.id}`).join("|");
  useEffect(() => {
    if (!structureKey || mountedFor.current === structureKey) return;
    mountedFor.current = structureKey;
    sqlFieldsRef.current.forEach((f) => {
      if (f.hasOptions) loadOptions(f, "");
      if (f.hasDefault) applyDefault(f, { onlyIfEmpty: true });
    });
  }, [structureKey, loadOptions, applyDefault]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  /** call from DynamicForm's onValuesChange(values, changedName) */
  const handleValuesChange = useCallback((_values, changedName) => {
    if (!changedName) return;
    const changed = (fieldsRef.current || []).find((f) => f.name === changedName.split(".")[0]);
    if (!changed) return;
    const hit = (deps) => deps.some((ph) => norm(ph) === norm(changed.label) || norm(ph) === norm(changed.name));

    sqlFieldsRef.current.forEach((f) => {
      if (f.name === changed.name) return;
      if (f.hasOptions && hit(f.optionDeps)) {
        clearTimeout(timers.current[`o:${f.name}`]);
        timers.current[`o:${f.name}`] = setTimeout(() => loadOptions(f, ""), DEBOUNCE_MS);
      }
      if (f.hasDefault && hit(f.defaultDeps)) {
        clearTimeout(timers.current[`d:${f.name}`]);
        timers.current[`d:${f.name}`] = setTimeout(() => applyDefault(f), DEBOUNCE_MS);
      }
    });
  }, [loadOptions, applyDefault]);

  const getSearchHandler = useCallback((name) => {
    if (!searchHandlers.current[name]) {
      searchHandlers.current[name] = (text) => {
        const f = sqlFieldsRef.current.find((x) => x.name === name);
        if (f) loadOptions(f, text || "");
      };
    }
    return searchHandlers.current[name];
  }, [loadOptions]);

  const fieldsWithSql = useMemo(() => {
    if (!sqlFields.length) return fields;
    return fields.map((f) => {
      const sf = sqlFields.find((x) => x.name === f.name);
      if (!sf?.hasOptions) return f;
      return {
        ...f,
        options: optionsByField[f.name] ?? f.options ?? [],
        isLoading: Boolean(loadingByField[f.name]) && !(optionsByField[f.name]?.length),
        onSearch: getSearchHandler(f.name),
      };
    });
  }, [fields, sqlFields, optionsByField, loadingByField, getSearchHandler]);

  return { fields: fieldsWithSql, handleValuesChange };
}