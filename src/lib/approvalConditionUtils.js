import { OPERATORS, OPERATORS_BY_KIND, BOOLEAN_OPTIONS, CONDITION_TYPES } from '@/config/constants/approvalConditions.constants';

const hasText = (v) => v !== undefined && v !== null && String(v).trim() !== '';

export const operatorsForKind = (kind) =>
  (OPERATORS_BY_KIND[kind] || OPERATORS_BY_KIND.text).map((op) => ({ value: op, label: OPERATORS[op].label }));

export const operatorNeed = (op) => OPERATORS[op]?.need || 'single';

export const blankRule = () => ({ field: '', manual: false, kind: 'text', operator: '', value: '', value2: '' });

export const blankCondition = (type = CONDITION_TYPES.ROUTE) => ({
  name: '',
  type,
  stageId: '',
  logic: 'AND',
  priority: '',
  status: 'active',
  rules: [blankRule()],
  approvers: [{ roleId: '', userIds: [], userOptions: [] }],
});

// ---------- form -> API ----------
const toScalar = (raw, kind) => {
  if (kind === 'number') {
    const n = Number(String(raw).replace(/,/g, '').trim());
    return Number.isFinite(n) ? n : String(raw).trim();
  }
  if (kind === 'boolean') return String(raw) === 'true';
  return typeof raw === 'string' ? raw.trim() : raw;
};

const toList = (raw, kind) => {
  const items = Array.isArray(raw) ? raw : String(raw || '').split(',');
  return items.map((i) => (typeof i === 'string' ? i.trim() : i)).filter((i) => hasText(i)).map((i) => toScalar(i, kind));
};

const VALUE_TYPE = { number: 'number', date: 'date', boolean: 'boolean' };

export const ruleToPayload = (rule) => {
  const need = operatorNeed(rule.operator);
  const out = { field: String(rule.field).trim(), operator: rule.operator };
  if (VALUE_TYPE[rule.kind]) out.valueType = VALUE_TYPE[rule.kind];
  if (need === 'single') out.value = toScalar(rule.value, rule.kind);
  if (need === 'list') out.value = toList(rule.value, rule.kind);
  if (need === 'range') out.value = [toScalar(rule.value, rule.kind), toScalar(rule.value2, rule.kind)];
  return out;
};

// Returns an error message or null. The API validates again, this just saves a round trip.
export const validateCondition = (values) => {
  if (!hasText(values.name)) return 'Condition name is required';
  if (!values.rules?.length) return 'Add at least one rule';
  for (let i = 0; i < values.rules.length; i += 1) {
    const r = values.rules[i];
    const at = `Rule ${i + 1}`;
    if (!hasText(r.field)) return `${at}: select a field`;
    if (!r.operator) return `${at}: select a condition`;
    const need = operatorNeed(r.operator);
    if (need === 'single' && !hasText(r.value)) return `${at}: ${r.kind === 'boolean' ? 'select Yes or No' : 'enter a value'}`;
    if (need === 'list' && !toList(r.value, r.kind).length) return `${at}: enter at least one value`;
    if (need === 'range') {
      if (!hasText(r.value) || !hasText(r.value2)) return `${at}: enter both values`;
      const a = toScalar(r.value, r.kind);
      const b = toScalar(r.value2, r.kind);
      if (r.kind === 'number' && typeof a === 'number' && typeof b === 'number' && a > b) return `${at}: first value must not be greater than the second`;
    }
    if (r.kind === 'number' && need !== 'none' && need !== 'list') {
      const parts = need === 'range' ? [r.value, r.value2] : [r.value];
      if (parts.some((p) => typeof toScalar(p, 'number') !== 'number')) return `${at}: enter a valid number`;
    }
  }
  if (values.type === CONDITION_TYPES.ROUTE) {
    if (!values.stageId) return 'Select the stage this condition applies to';
    const approvers = values.approvers || [];
    if (!approvers.length || approvers.some((a) => !a.roleId)) return 'Add at least one approver with a role';
    const roles = approvers.map((a) => a.roleId);
    if (new Set(roles).size !== roles.length) return 'Each role can be added only once per condition';
  }
  return null;
};

export const buildConditionPayload = (values, isEdit) => {
  const body = {
    name: values.name.trim(),
    logic: values.logic,
    status: values.status,
    rules: values.rules.map(ruleToPayload),
  };
  if (hasText(values.priority)) body.priority = Number(values.priority);
  if (!isEdit) {
    body.type = values.type;
    if (values.type === CONDITION_TYPES.ROUTE) body.stageId = values.stageId;
  }
  if (values.type === CONDITION_TYPES.ROUTE) {
    body.approvers = values.approvers.map((a) => ({
      roleId: a.roleId,
      ...(a.userIds?.length ? { userIds: a.userIds } : {}),
    }));
  }
  return body;
};

export const findCatalogField = (catalog, field) => {
  const exact = catalog.find((f) => f.key === field);
  if (exact) return exact;
  const lower = String(field ?? '').trim().toLowerCase();
  if (!lower) return undefined;
  return catalog.find((f) => f.key.toLowerCase() === lower) || catalog.find((f) => String(f.label).trim().toLowerCase() === lower);
};

const kindFromRule = (rule, catalog) => {
  const known = findCatalogField(catalog, rule.field);
  if (known) return known.kind;
  if (rule.valueType === 'number') return 'number';
  if (rule.valueType === 'date') return 'date';
  if (rule.valueType === 'boolean') return 'boolean';
  return 'text';
};

export const ruleToForm = (rule, catalog = []) => {
  const known = findCatalogField(catalog, rule.field);
  const kind = kindFromRule(rule, catalog);
  const need = operatorNeed(rule.operator);
  // a rule saved with a wrong-cased key is shown against the real field, so re-saving fixes it
  const base = { field: known ? known.key : rule.field, manual: !known, kind, operator: rule.operator, value: '', value2: '' };
  if (need === 'single') base.value = kind === 'boolean' ? String(!!rule.value) : String(rule.value ?? '');
  if (need === 'list') base.value = known?.options ? (rule.value || []).map(String) : (rule.value || []).join(', ');
  if (need === 'range') {
    base.value = String(rule.value?.[0] ?? '');
    base.value2 = String(rule.value?.[1] ?? '');
  }
  return base;
};

export const groupConditionApprovers = (approvers = []) => {
  const byRole = new Map();
  approvers.forEach((a) => {
    if (!byRole.has(a.roleId)) byRole.set(a.roleId, { roleId: a.roleId, userIds: [], userOptions: [] });
    if (a.userId) byRole.get(a.roleId).userIds.push(a.userId);
  });
  return Array.from(byRole.values());
};

export const conditionToForm = (condition, catalog = []) => ({
  name: condition.name || '',
  type: condition.type,
  stageId: condition.stageId || '',
  logic: condition.logic || 'AND',
  priority: condition.priority ?? '',
  status: condition.status || 'active',
  rules: (condition.rules || []).map((r) => ruleToForm(r, catalog)),
  approvers: (condition.approvers || []).length
    ? groupConditionApprovers(condition.approvers)
    : [{ roleId: '', userIds: [], userOptions: [] }],
});

// ---------- display ----------
const valueText = (rule, options) => {
  const label = (v) => options?.find((o) => String(o.value) === String(v))?.label ?? String(v);
  const need = operatorNeed(rule.operator);
  if (need === 'none') return '';
  if (need === 'range') return `${rule.value?.[0]} and ${rule.value?.[1]}`;
  if (need === 'list') return (rule.value || []).map(label).join(', ');
  if (rule.valueType === 'boolean') return rule.value ? 'Yes' : 'No';
  return label(rule.value);
};

export const describeRule = (rule, catalog = []) => {
  const known = findCatalogField(catalog, rule.field);
  const op = OPERATORS[rule.operator];
  const options = known?.options || (rule.valueType === 'boolean' ? BOOLEAN_OPTIONS : undefined);
  return [known?.label || rule.field, op?.symbol || rule.operator, valueText(rule, options)].filter(Boolean).join(' ');
};

export const coerceTestValue = (raw, kind) => {
  if (!hasText(raw)) return undefined;
  if (kind === 'number') {
    const n = Number(String(raw).replace(/,/g, ''));
    return Number.isFinite(n) ? n : raw;
  }
  if (kind === 'boolean') return String(raw) === 'true';
  return raw;
};
