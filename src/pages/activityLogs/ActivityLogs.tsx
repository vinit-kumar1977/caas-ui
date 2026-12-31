import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { format, isValid, parseISO } from "date-fns";
import { ArrowDown, ArrowRight, ArrowUp, CalendarDays, Check, Copy, Download, FileSearch, FilterX, Loader2, Search, ShieldCheck, X } from "lucide-react";
import Selection from "@/components/common/Selection";
import { useQueries } from "@tanstack/react-query";
import api from "@/services/api";
import { useCommon } from "@/context/CommonContext";
import { HOME, ACTIVITY_LOGS } from "@/routes/webRoutes";
import { useFilters } from "@/components/filter/useFilters";
import { useFetch, useInfiniteFetch } from "@/hooks/api";
import useActivityRealtime from "@/hooks/socket/useActivityRealtime";
import { useInfiniteOptions } from "@/hooks/useInfiniteOptions/useInfiniteOptions";
import { ACTIVITY_MODULE_OPTIONS, ACTIVITY_ACTION_OPTIONS, getActionKind, getActionLabel, getModuleLabel } from "@/config/constants/activity.constants";

const PAGE_SIZE = 20;

// Single-request limits (no API calls inside loops)
const NAME_LIST_LIMIT = 500;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const pickValue = (v) => {
  const x = Array.isArray(v) ? v[0] : v;
  const out = x && typeof x === "object" ? x.value : x;
  return out === undefined || out === null ? "" : String(out);
};

const endpointForField = (key = "", log = {}) => {
  const k = key.toLowerCase();
  if (["added", "removed"].includes(k)) {
    if (log.module === "permission") return "permissions";
    if (log.module === "role-group") return "roles";
    if (log.module === "user-group") return "users";
    return null;
  }
  if (k.includes("rolegroup")) return "role-groups";
  if (k.includes("usergroup") || k === "groupid" || k === "groupids") return "user-groups";
  if (k.includes("product")) return "products";
  if (k.includes("warehouse")) return "warehouses";
  if (k === "form" || k === "formid") return "forms";
  if (k === "workflow" || k === "workflowid") return "workflows";
  if (k.includes("tenant")) return "tenants";
  if (k.includes("company")) return "companies";
  if (k.includes("permission")) return "permissions";
  if (k.startsWith("role")) return "roles";
  if (/user|member|owner|created|updated|assigned/.test(k)) return "users";
  return null;
};

const pickName = (data) => {
  const u = data?.data?.detail || data?.data || {};
  const direct = (o) =>
    o?.name || o?.title || o?.fullName || [o?.firstName, o?.lastName].filter(Boolean).join(" ") || o?.email || o?.code || null;
  if (direct(u)) return direct(u);
  const nested = Object.values(u).find((v) => v && typeof v === "object" && !Array.isArray(v) && direct(v));
  return nested ? direct(nested) : null;
};

const nameOf = (o) =>
  o?.name || o?.title || o?.productName || o?.fullName || [o?.firstName, o?.lastName].filter(Boolean).join(" ") || o?.email || o?.code || null;

// Single request, no loop
const fetchNameMapFromList = async (endpoint) => {
  const map = {};
  const { data } = await api.get(`/${endpoint}`, { params: { page: 1, limit: NAME_LIST_LIMIT } });
  const body = data?.data;
  const rows = Array.isArray(body) ? body : Object.values(body || {}).find(Array.isArray) || [];
  rows.forEach((row) => {
    const id = row?.id || row?._id;
    const name = nameOf(row);
    if (id && name) map[id] = name;
  });
  return map;
};

const collectIdRefs = (activities) => {
  const refs = new Map();
  const add = (key, val, log) => {
    const endpoint = endpointForField(key, log);
    if (!endpoint) return;
    const values = Array.isArray(val) ? val : [val];
    values.forEach((v) => {
      if (typeof v === "string" && UUID_RE.test(v)) refs.set(`${endpoint}:${v}`, { endpoint, id: v });
    });
  };
  activities.forEach((log) => {
    [log.oldValue, log.newValue].forEach((obj) => {
      if (obj && typeof obj === "object") Object.entries(obj).forEach(([k, v]) => add(k, v, log));
    });
  });
  return [...refs.values()];
};

const HIDDEN_KEYS = ["createdAt", "updatedAt", "deletedAt", "id", "tenantId"];

const BADGE = {
  create: "bg-emerald-50 text-emerald-700 border-emerald-200",
  update: "bg-blue-50 text-blue-700 border-blue-200",
  delete: "bg-rose-50 text-rose-700 border-rose-200",
  login: "bg-violet-50 text-violet-700 border-violet-200",
  logout: "bg-slate-100 text-slate-600 border-slate-200",
  security: "bg-indigo-50 text-indigo-700 border-indigo-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  other: "bg-gray-100 text-gray-600 border-gray-200",
};
const DOT = {
  create: "bg-emerald-500",
  update: "bg-blue-500",
  delete: "bg-rose-500",
  login: "bg-violet-500",
  logout: "bg-slate-400",
  security: "bg-indigo-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  other: "bg-gray-400",
};
const AVATAR = ["bg-indigo-600", "bg-emerald-600", "bg-amber-600", "bg-rose-600", "bg-cyan-600", "bg-violet-600"];

const toDate = (value) => {
  const d = typeof value === "string" ? parseISO(value) : new Date(value);
  return isValid(d) ? d : null;
};

const resolve = (val, idNameMap) => {
  if (typeof val === "string" && UUID_RE.test(val)) return idNameMap[val] || val;
  if (Array.isArray(val)) return val.map((v) => resolve(v, idNameMap));
  return val;
};

const show = (val, idNameMap) => {
  if (val === null || val === undefined || val === "") return "Empty";
  const r = resolve(val, idNameMap);
  if (Array.isArray(r) && r.every((v) => typeof v !== "object")) return r.length ? r.join(", ") : "Empty";
  if (typeof r === "object") {
    try {
      return Object.keys(r).length ? JSON.stringify(r) : "Empty";
    } catch {
      return "Object Data";
    }
  }
  return String(r);
};

const getChanges = (log, idNameMap = {}) => {
  const o = log.oldValue && typeof log.oldValue === "object" ? log.oldValue : {};
  const n = log.newValue && typeof log.newValue === "object" ? log.newValue : {};
  const isCreate = getActionKind(log.action) === "create";
  return [...new Set([...Object.keys(o), ...Object.keys(n)])]
    .filter((k) => !HIDDEN_KEYS.includes(k))
    .map((k) => ({ field: k, before: show(o[k], idNameMap), after: show(n[k], idNameMap) }))
    .filter((c) => c.before !== c.after)
    .filter((c) => !(isCreate && c.after === "Empty"));
};

const NAME_KEYS = [
  "name", "title", "displayName", "fullName", "requestNumber", "requestNo", "referenceNumber", "referenceId",
  "documentNumber", "prNumber", "number", "code", "email", "productName", "formName", "approvalName", "workflowName", "stageName",
];
const readable = (v) => (typeof v === "string" || typeof v === "number") && String(v).trim() && !UUID_RE.test(String(v)) ? String(v) : null;
const pickReadable = (obj) => {
  if (!obj || typeof obj !== "object") return null;
  for (const k of NAME_KEYS) {
    const hit = readable(obj[k]);
    if (hit) return hit;
  }
  const loose = Object.keys(obj).find((k) => /(number|code|name|title)$/i.test(k) && readable(obj[k]));
  return loose ? readable(obj[loose]) : null;
};

const affectedLabel = (log, labelMap = {}) => {
  const named = pickReadable(log.newValue) || pickReadable(log.oldValue) || pickReadable(log.metadata) || labelMap[log.entityId];
  if (named) return { text: named, isName: true };
  return { text: log.entityId ? `#${String(log.entityId).slice(0, 8)}` : "-", isName: false };
};

const MERGE_WINDOW_MS = 2000;
const MERGE_KINDS = ["create", "update", "delete"];
const mergeDuplicateLogs = (list) => {
  const out = [];
  list.forEach((log) => {
    if (!log.entityId || !MERGE_KINDS.includes(getActionKind(log.action))) {
      out.push(log);
      return;
    }
    const t = new Date(log.createdAt).getTime();
    const idx = out.findIndex(
      (o) =>
        o.entityId === log.entityId &&
        o.module === log.module &&
        o.action === log.action &&
        Math.abs(new Date(o.createdAt).getTime() - t) <= MERGE_WINDOW_MS,
    );
    if (idx === -1) {
      out.push(log);
      return;
    }
    const twin = out[idx];
    const size = (x) => Object.keys(x.newValue || {}).length;
    const [rich, other] = size(twin) >= size(log) ? [twin, log] : [log, twin];
    out[idx] = {
      ...rich,
      oldValue: { ...(other.oldValue || {}), ...(rich.oldValue || {}) },
      newValue: { ...(other.newValue || {}), ...(rich.newValue || {}) },
    };
  });
  return out;
};

const CopyId = ({ value }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      title="Copy ID"
      onClick={() => {
        navigator.clipboard?.writeText(String(value));
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      }}
      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {done ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
    </button>
  );
};

const ActionBadge = ({ action }) => {
  const kind = getActionKind(action);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE[kind] || BADGE.other}`}>
      <span className={`size-1.5 rounded-full ${DOT[kind] || DOT.other}`} />
      {getActionLabel(action)}
    </span>
  );
};

const UserCell = ({ id, name }) => {
  const label = name || (id ? String(id).slice(0, 8) : "-");
  const color = AVATAR[(String(id || "").charCodeAt(0) || 0) % AVATAR.length];
  return (
    <div className="flex items-center gap-1">
      <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${color}`}>
        {label.charAt(0).toUpperCase()}
      </span>
      <span className="truncate font-medium text-foreground">{label}</span>
    </div>
  );
};

const humanize = (key = "") =>
  key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());

const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
const titleCase = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
const prettyValue = (v, field = "") => {
  if (v === "Empty") return v;
  if (ISO_RE.test(v)) {
    const d = toDate(v);
    if (d) return format(d, "dd MMM yyyy, HH:mm:ss");
  }
  if (/^[A-Za-z]+(_[A-Za-z]+)+$/.test(v) && !/^[A-Z0-9_]+$/.test(v)) return titleCase(v.replace(/_/g, " ").toLowerCase());
  if (/^[A-Z]+(_[A-Z]+)+$/.test(v)) return titleCase(v.replace(/_/g, " ").toLowerCase());
  if (/(status|type|stage|priority)$/i.test(field) && /^[a-z]+$/.test(v)) return titleCase(v);
  return v;
};

const InfoItem = ({ label, children }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    <div className="mt-1 break-words text-sm text-foreground">{children || "-"}</div>
  </div>
);

const IdRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 py-2">
    <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
    <span className="flex min-w-0 items-center gap-1">
      <span className="truncate font-mono text-xs text-foreground">{value || "-"}</span>
      {value && <CopyId value={value} />}
    </span>
  </div>
);

const DetailSheet = ({ log, userNameMap, idNameMap, onClose }) => {
  const [current, setCurrent] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (log) {
      setCurrent(log);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const t = setTimeout(() => setCurrent(null), 250);
    return () => clearTimeout(t);
  }, [log]);

  useEffect(() => {
    if (!log) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [log, onClose]);

  if (!current) return null;
  const changes = getChanges(current, idNameMap);
  const affected = affectedLabel(current, idNameMap);
  const d = toDate(current.createdAt);
  const isCreate = getActionKind(current.action) === "create";

  return createPortal(
    <div className="fixed inset-0 z-[1000]">
      <div
        className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-detail-title"
        className={`absolute right-0 top-0 flex h-full w-full max-w-xl flex-col bg-background shadow-2xl transition-transform duration-300 ease-out ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <h2 id="activity-detail-title" className="mt-0 text-lg font-semibold tracking-tight text-foreground">
              {getModuleLabel(current.module)} {affected.isName ? `· ${affected.text}` : ""}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{d ? format(d, "dd MMM yyyy, HH:mm:ss") : "-"}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <section className="grid grid-cols-1 gap-x-5 gap-y-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
            <InfoItem label="User">
              <UserCell id={current.actorId} name={userNameMap[current.actorId]} />
            </InfoItem>
            <InfoItem label="Action">
              <ActionBadge action={current.action} />
            </InfoItem>
            <InfoItem label="Type">{getModuleLabel(current.module)}</InfoItem>
            <InfoItem label="Affected">{affected.text}</InfoItem>
            <InfoItem label="Solution">{current.solutionName}</InfoItem>
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-foreground">
              {isCreate ? "Details" : "Changes"} <span className="font-normal text-muted-foreground">({changes.length})</span>
            </h3>
            {changes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                No field changes recorded
              </div>
            ) : (
              <ul className="space-y-2">
                {changes.map((c) => (
                  <li key={c.field} className="rounded-xl border border-border bg-card px-4 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{humanize(c.field)}</p>
                    <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                      {isCreate ? (
                        <span className="break-words font-medium text-foreground">{prettyValue(c.after, c.field)}</span>
                      ) : (
                        <>
                          <span className="break-all rounded-md bg-red-50 px-2.5 py-1 text-red-700 line-through decoration-red-300 dark:bg-red-950/40 dark:text-red-300">
                            {prettyValue(c.before, c.field)}
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                          <span className="break-all rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                            {prettyValue(c.after, c.field)}
                          </span>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold text-foreground">Technical details</h3>
            <div className="divide-y divide-border rounded-xl border border-border bg-card px-4">
              <IdRow label="Record ID" value={current.entityId} />
              <IdRow label="User ID" value={current.actorId} />
              <IdRow label="Activity ID" value={current.id} />
            </div>
          </section>
        </div>
      </aside>
    </div>,
    document.body,
  );
};

const TH = "sticky top-0 z-10 bg-muted/90 px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground backdrop-blur";

const TableSkeleton = () => (
  <tbody>
    {Array.from({ length: 8 }).map((_, i) => (
      <tr key={i} className="border-t border-border/60">
        {[28, 36, 24, 28, 40, 20].map((w, j) => (
          <td key={j} className="px-4 py-4">
            <div className="h-4 animate-pulse rounded bg-muted" style={{ width: `${w * 3}px`, maxWidth: "100%" }} />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);

const ActivityLogTable = ({ activities = [], userNameMap = {}, idNameMap = {}, sortDir = "DESC", onToggleSort, loading = false }) => {
  const [selected, setSelected] = useState(null);
  const seen = useRef(null);
  const [fresh, setFresh] = useState(() => new Set());

  useEffect(() => {
    const ids = activities.map((a) => a.id);
    if (seen.current === null) {
      seen.current = new Set(ids);
      return;
    }
    const added = ids.filter((id) => !seen.current.has(id));
    ids.forEach((id) => seen.current.add(id));
    if (!added.length) return;
    setFresh(new Set(added));
    const t = setTimeout(() => setFresh(new Set()), 4000);
    return () => clearTimeout(t);
  }, [activities]);

  const SortIcon = sortDir === "ASC" ? ArrowUp : ArrowDown;

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className={TH}>
                  <button type="button" onClick={onToggleSort} className="inline-flex items-center gap-1.5 uppercase transition-colors hover:text-foreground">
                    Date & time <SortIcon className="size-3.5" />
                  </button>
                </th>
                <th className={TH}>User</th>
                <th className={TH}>Action</th>
                <th className={TH}>Type</th>
                <th className={TH}>Affected</th>
                <th className={`${TH} text-right`}>Details</th>
              </tr>
            </thead>
            {loading ? (
              <TableSkeleton />
            ) : (
              <tbody>
                {activities.map((log) => {
                  const d = toDate(log.createdAt);
                  const affected = affectedLabel(log, idNameMap);
                  return (
                    <tr
                      key={log.id}
                      className={`border-t border-border/60 transition-colors duration-700 ${fresh.has(log.id) ? "bg-primary/10" : "hover:bg-muted/40"}`}
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                          <div className="font-medium text-foreground">{d ? format(d, "dd MMM yyyy") : "-"}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{d ? format(d, "HH:mm:ss") : ""}</div>
                      </td>
                      <td className="max-w-[220px] px-5 py-4">
                        <UserCell id={log.actorId} name={userNameMap[log.actorId]} />
                      </td>
                      <td className="px-5 py-4">
                        <ActionBadge action={log.action} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-foreground">{getModuleLabel(log.module)}</td>
                      <td className="max-w-[300px] px-5 py-4">
                        <div className="flex items-center gap-1">
                          <div className="min-w-0">
                            <div
                              className={`truncate ${affected.isName ? "font-medium text-foreground" : "font-mono text-xs text-muted-foreground"}`}
                              title={log.entityId}
                            >
                              {affected.text}
                            </div>
                          </div>
                          {log.entityId && <CopyId value={log.entityId} />}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(log)}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                          aria-label={`View details for ${getModuleLabel(log.module)} activity`}
                        >
                          View <ArrowRight className="size-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            )}
          </table>
        </div>
      </div>
      <DetailSheet log={selected} userNameMap={userNameMap} idNameMap={idNameMap} onClose={() => setSelected(null)} />
    </>
  );
};

const ActivityLogs = () => {
  const { setBreadcrumbs } = useCommon();
  useActivityRealtime(); // new activity rows appear without a refresh
  const { filters, handleFilterChange, clearFilters } = useFilters({ ignorePage: true });
  const [sortDir, setSortDir] = useState("DESC");
  const [affectedValue, setAffectedValue] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: ACTIVITY_LOGS, label: "Audit Logs" },
    ]);
  }, [setBreadcrumbs]);

  const [startDate, endDate] = (filters.createdAt || ",").split(",");
  const today = format(new Date(), "yyyy-MM-dd");
  const setRange = (start, end) => {
    if (!start && !end) return handleFilterChange("createdAt", "");
    handleFilterChange("createdAt", `${start || end},${end || start}`);
  };
  const setPresetRange = (days) => {
    if (!days) return setRange("", "");
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    setRange(format(start, "yyyy-MM-dd"), today);
  };

  const {
    options: userOptions,
    loadMore: loadMoreUsers,
    hasMore: hasMoreUsers,
    isFetchingMore: isFetchingUsers,
    setSearchTerm: handleUserSearch,
    isLoading: isLoadingUsers,
  } = useInfiniteOptions(`users/list`, { limit: 20 }, {
    dataKey: "data.users",
    labelKey: "name",
    valueKey: "id",
    searchKey: "search",
    staleTime: 0,
  });

  const queryParams = useMemo(() => {
    const { createdAt, ...rest } = filters;
    const clean = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== "" && v !== null && v !== undefined));
    const params = { limit: PAGE_SIZE, sortBy: "createdAt", sortOrder: sortDir, ...clean };
    const value = affectedValue.trim();
    if (value) {
      if (UUID_RE.test(value)) params.entityId = value;
      else params.search = value;
    }
    if (createdAt) {
      const [from, to] = createdAt.split(",");
      params.from = new Date(`${from}T00:00:00`).toISOString();
      params.to = new Date(`${to}T23:59:59.999`).toISOString();
    }
    return params;
  }, [filters, sortDir, affectedValue]);
  const {
    data: apiResponse,
    isLoading,
    isFetching,
    isError,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteFetch({
    module: "activity-logs",
    params: queryParams,
    options: {
      queryKey: ["activity-logs"],
      placeholderData: (previous) => previous,
    },
  });

  const activities = useMemo(() => {
    const seen = new Map();
    (apiResponse?.pages || []).forEach((pageData) => {
      (pageData?.data?.activities || []).forEach((row) => {
        if (!seen.has(row.id)) seen.set(row.id, row);
      });
    });
    const list = [...seen.values()];
    const dir = sortDir === "ASC" ? 1 : -1;
    return mergeDuplicateLogs([...list].sort((a, b) => dir * (new Date(a.createdAt) - new Date(b.createdAt))));
  }, [apiResponse, sortDir]);

  const { data: usersResponse } = useFetch("users", null, { limit: 100 });

  const baseNameMap = useMemo(() => {
    const map = {};
    const rawUsers = usersResponse?.data?.users || usersResponse?.data || [];
    (Array.isArray(rawUsers) ? rawUsers : []).forEach((u) => {
      const name = u.name || u.fullName || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email;
      const id = u.id || u._id || u.userId;
      if (id && name) map[id] = name;
    });
    (userOptions || []).forEach((o) => {
      if (o.value && o.label && !map[o.value]) map[o.value] = o.label;
    });
    return map;
  }, [usersResponse, userOptions]);

  const missingActorIds = useMemo(
    () => [...new Set(activities.map((a) => a.actorId).filter((id) => id && !baseNameMap[id]))],
    [activities, baseNameMap],
  );

  const actorQueries = useQueries({
    queries: missingActorIds.map((id) => ({
      queryKey: ["activity-actor", id],
      queryFn: async () => {
        const { data } = await api.get(`/users/${id}`);
        const u = data?.data?.detail || data?.data || {};
        return u.name || u.fullName || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email || null;
      },
      staleTime: 60 * 1000,
      retry: false,
    })),
  });

  const userNameMap = useMemo(() => {
    const map = { ...baseNameMap };
    missingActorIds.forEach((id, i) => {
      if (actorQueries[i]?.data) map[id] = actorQueries[i].data;
    });
    return map;
  }, [baseNameMap, missingActorIds, actorQueries.map((q) => q.data).join("|")]);

  const idRefs = useMemo(
    () => collectIdRefs(activities).filter((r) => !(r.endpoint === "users" && userNameMap[r.id])),
    [activities, userNameMap],
  );

  const refQueries = useQueries({
    queries: idRefs.map(({ endpoint, id }) => ({
      queryKey: ["activity-ref", endpoint, id],
      queryFn: async () => {
        const { data } = await api.get(`/${endpoint}/${id}`);
        return pickName(data);
      },
      staleTime: 60 * 1000,
      retry: false,
    })),
  });

  const detailState = idRefs.map((r, i) => `${r.endpoint}:${refQueries[i]?.isError || (refQueries[i]?.isSuccess && !refQueries[i]?.data) ? "x" : "ok"}`);
  const listEndpoints = useMemo(
    () => [...new Set(detailState.filter((v) => v.endsWith(":x")).map((v) => v.split(":")[0]))],
    [detailState.join("|")],
  );

  const listQueries = useQueries({
    queries: listEndpoints.map((endpoint) => ({
      queryKey: ["activity-ref-list", endpoint],
      queryFn: () => fetchNameMapFromList(endpoint),
      staleTime: 60 * 1000,
      retry: false,
    })),
  });

  const idNameMap = useMemo(() => {
    const map = { ...userNameMap };
    listQueries.forEach((q) => q.data && Object.assign(map, q.data));
    idRefs.forEach((r, i) => {
      if (refQueries[i]?.data) map[r.id] = refQueries[i].data;
    });
    return map;
  }, [userNameMap, idRefs, refQueries.map((q) => q.data).join("|"), listQueries.map((q) => (q.data ? Object.keys(q.data).length : 0)).join("|")]);
  const entityNameMap = useMemo(() => {
    const m = {};
    activities.forEach((log) => {
      if (!log.entityId || m[log.entityId]) return;
      const n = pickReadable(log.newValue) || pickReadable(log.oldValue) || pickReadable(log.metadata);
      if (n) m[log.entityId] = n;
    });
    return m;
  }, [activities]);

  const labelMap = useMemo(() => ({ ...idNameMap, ...entityNameMap }), [idNameMap, entityNameMap]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (el && hasNextPage && !isFetching && el.scrollHeight - el.scrollTop <= el.clientHeight + 50) {
      fetchNextPage();
    }
  };

  const handleDownloadCsv = async () => {
    setIsExporting(true);
    try {
      const { limit, ...exportParams } = queryParams;
      const response = await api.get("/activity-logs/export", {
        params: exportParams,
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `audit-log-${format(new Date(), "yyyyMMdd-HHmm")}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      if (response.headers?.["x-export-truncated"] === "true") {
        alert("Export is limited to the maximum allowed records. Please apply filters to narrow down.");
      }
    } catch (error) {
      alert("Failed to export CSV. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const hasFilters = Object.values(filters).some((v) => v !== "" && v !== null && v !== undefined) || Boolean(affectedValue);
  const control = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30";
  const label = "mb-1.5 block text-xs font-medium text-muted-foreground";

  return (
    <div ref={scrollRef} onScroll={handleScroll} className="relative z-0 h-full overflow-y-auto bg-muted/30 px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:flex">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Audit log</h1>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                  Live
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Review account activity and changes across your workspace.</p>
            </div>
          </div>
          <button
            onClick={handleDownloadCsv}
            disabled={isExporting || activities.length === 0}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            Export CSV
          </button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold text-foreground">Filter activity</h2>
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  clearFilters();
                  setAffectedValue("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <FilterX className="size-3.5" /> Clear all
              </button>
            )}
          </div>
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-muted-foreground">Quick range</span>
              {[
                { label: "Today", days: 1 },
                { label: "7 days", days: 7 },
                { label: "30 days", days: 30 },
                { label: "All time", days: 0 },
              ].map(({ label: rangeLabel, days }) => {
                const rangeStart = days ? new Date() : null;
                if (rangeStart) rangeStart.setDate(rangeStart.getDate() - (days - 1));
                const isSelected = days && rangeStart
                  ? startDate === format(rangeStart, "yyyy-MM-dd") && endDate === today
                  : !startDate && !endDate;
                return (
                  <button
                    key={rangeLabel}
                    type="button"
                    onClick={() => setPresetRange(days)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {rangeLabel}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div>
                <label htmlFor="activity-start-date" className={label}>Start date</label>
                <input id="activity-start-date" type="date" max={endDate || today} value={startDate || ""} onChange={(e) => setRange(e.target.value, endDate)} className={control} />
              </div>
              <div>
                <label htmlFor="activity-end-date" className={label}>End date</label>
                <input id="activity-end-date" type="date" min={startDate || undefined} max={today} value={endDate || ""} onChange={(e) => setRange(startDate, e.target.value)} className={control} />
              </div>
              <div>
                <label className={label}>Type</label>
                <div className="[&_button]:!h-10 [&_button]:!min-h-10 [&_[role=combobox]]:!h-10 [&_[role=combobox]]:!min-h-10 [&_[role=combobox]]:!text-sm [&_button]:!text-sm [&>div]:w-full">
                  <Selection
                    options={ACTIVITY_MODULE_OPTIONS}
                    placeholder="All types"
                    isMulti={false}
                    selected={filters.module || ""}
                    setSelected={(val) => handleFilterChange("module", pickValue(val))}
                  />
                </div>
              </div>
              <div>
                <label className={label}>Action</label>
                <div className="[&_button]:!h-10 [&_button]:!min-h-10 [&_[role=combobox]]:!h-10 [&_[role=combobox]]:!min-h-10 [&_[role=combobox]]:!text-sm [&_button]:!text-sm [&>div]:w-full">
                  <Selection
                    options={ACTIVITY_ACTION_OPTIONS}
                    placeholder="All actions"
                    isMulti={false}
                    selected={filters.action || ""}
                    setSelected={(val) => handleFilterChange("action", pickValue(val))}
                  />
                </div>
              </div>
              <div>
                <label className={label}>User</label>
                <div className="[&_button]:!h-10 [&_button]:!min-h-10 [&_[role=combobox]]:!h-10 [&_[role=combobox]]:!min-h-10 [&_[role=combobox]]:!text-sm [&_button]:!text-sm [&>div]:w-full">
                  <Selection
                    options={userOptions}
                    placeholder="All users"
                    isMulti={false}
                    selected={filters.actorId || ""}
                    setSelected={(val) => handleFilterChange("actorId", pickValue(val))}
                    isLoading={isLoadingUsers || isFetchingUsers}
                    onSearch={handleUserSearch}
                    onBottomScroll={hasMoreUsers ? loadMoreUsers : undefined}
                  />
                </div>
              </div>
              <div>
                <label className={label}>Affected record</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={affectedValue}
                    onChange={(e) => setAffectedValue(e.target.value)}
                    aria-label="Search affected record by name or ID"
                    placeholder="Search name or ID"
                    className={`${control} pl-9`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Table */}
        {isError ? (
          <div className="rounded-2xl border border-border bg-card py-16 text-center text-sm text-destructive">Failed to load activities. Please try again later.</div>
        ) : isLoading && activities.length === 0 ? (
          <ActivityLogTable loading />
        ) : activities.length > 0 ? (
          <ActivityLogTable
            activities={activities}
            userNameMap={userNameMap}
            idNameMap={labelMap}
            sortDir={sortDir}
            onToggleSort={() => setSortDir((d) => (d === "DESC" ? "ASC" : "DESC"))}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card py-16 text-center">
            <FileSearch className="size-9 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">No activity found</p>
            <p className="text-xs text-muted-foreground">Try a different date range or clear the filters.</p>
          </div>
        )}

        <div className="flex min-h-[40px] w-full items-center justify-between px-1 py-2 text-xs text-muted-foreground">
          <span>{activities.length > 0 ? `Showing ${activities.length}${hasNextPage ? "+" : ""} entries` : ""}</span>
          <span>
            {isFetching && activities.length > 0
              ? "Loading more..."
              : !hasNextPage && activities.length > 0
                ? "End of log"
                : hasNextPage
                  ? "Scroll for more"
                  : ""}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;