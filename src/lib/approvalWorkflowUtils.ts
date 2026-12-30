import { APPROVAL_MODULES, STATIC_APPROVAL_MODULES } from '@/config/constants/approvalWorkflow.constants';

// ---------- API response helpers ----------
// data: [] ya data: { workflows: [] } dono chalenge
export const pickList = (response) => {
  const d = response?.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    const arr = Object.values(d).find(Array.isArray);
    if (arr) return arr;
  }
  return [];
};

// data: {id..} ya data: { detail: {...} }
export const pickOne = (response) => {
  const d = response?.data;
  if (!d || typeof d !== 'object') return null;
  if (d.id) return d;
  const inner = Object.values(d).find((v) => v && typeof v === 'object' && !Array.isArray(v) && v.id);
  return inner || d;
};

// ---------- list -> options / maps ----------
export const toOptions = (list, labelFn, valueFn = (i) => i.id) =>
  (list || []).map((i) => ({ label: labelFn(i), value: valueFn(i) }));

export const toMap = (list, labelFn, idFn = (i) => i.id) =>
  Object.fromEntries((list || []).map((i) => [idFn(i), labelFn(i)]));

export const sortStages = (list) => [...(list || [])].sort((a, b) => (a.stage ?? 0) - (b.stage ?? 0));

export const userLabel = (u) =>
  u?.name ||
  [u?.firstName, u?.lastName].filter(Boolean).join(' ') ||
  u?.fullName ||
  u?.email ||
  u?.id;

// ---------- forms (static + dynamic) ----------
export const formOptionLabel = (f) => f.displayName || f.name || f.id;
// "CRM / Test Form"
export const formFullLabel = (f) => (f.module?.name ? `${f.module.name} / ${formOptionLabel(f)}` : formOptionLabel(f));
export const isStaticForm = (value) => STATIC_APPROVAL_MODULES.some((m) => m.value === value);

// ---------- display ----------
export const formatDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const describeApprover = (a, roleMap = {}) => {
  const role = a?.role?.name || a?.roleName || roleMap[a?.roleId] || a?.roleId || '—';
  const users = a?.users || a?.approverUsers || [];
  const userText = users.length
    ? users.map((u) => userLabel(u.user || u)).join(', ')
    : (a?.userIds || []).length
      ? `${a.userIds.length} selected user`
      : 'All users of role';
  return { role, userText };
};

// Workflow detail mein stages/approvers embed hote hain aur pending ke keys alag hain,
// isliye mutation ke baad saari approval queries ek saath refresh hoti hain.
const PREFIXES = [
  APPROVAL_MODULES.WORKFLOWS,
  APPROVAL_MODULES.STAGES,
  APPROVAL_MODULES.APPROVERS,
  APPROVAL_MODULES.CONFIGURATIONS,
  APPROVAL_MODULES.PENDING,
];
export const invalidateApproval = (queryClient) =>
  queryClient.invalidateQueries({
    predicate: (q) => PREFIXES.some((p) => String(q.queryKey?.[0] ?? '').startsWith(p)),
  });


  export const getApiErrorMessage = (error, fallback = 'Something went wrong') => {
  const d = error?.response?.data;
  const details = d?.error?.details || d?.errors?.details || d?.details;
  if (Array.isArray(details) && details[0]?.message) return String(details[0].message);
  return String(d?.errors?.message || d?.error?.message || d?.message || fallback);
};

export const stageOptionLabel = (s) => `${s.name} (Order ${s.stage})${s.isFinal ? ' • Final' : ''}`;
export const approverUserIds = (a) => {
  if (a?.userIds?.length) return a.userIds;
  const embedded = (a?.users || a?.approverUsers || []).map((u) => u.userId || u.user?.id || u.id).filter(Boolean);
  if (embedded.length) return embedded;
  return a?.userId ? [a.userId] : [];
};

export const groupApprovers = (approvers = []) => {
  const groups = new Map();
  (approvers || []).forEach((a) => {
    const fromStageId = a.fromStageId || 'draft';
    const key = `${fromStageId}|${a.stageId}|${a.roleId}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        fromStageId,
        stageId: a.stageId,
        roleId: a.roleId,
        roleName: a.role?.name || a.roleName || '',
        userIds: [],
        userOptions: [],
      });
    }
    const group = groups.get(key);
    approverUserIds(a).forEach((id) => { if (!group.userIds.includes(id)) group.userIds.push(id); });
    (a?.users || a?.approverUsers || []).forEach((u) => {
      const id = u.userId || u.user?.id || u.id;
      if (id && !group.userOptions.some((o) => o.value === id)) group.userOptions.push({ value: id, label: userLabel(u.user || u) });
    });
  });
  return Array.from(groups.values());
};
