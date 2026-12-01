import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import {
  METHOD_FIXED,
  METHOD_NONE,
  METHOD_PERCENT,
  OPERATORS,
  buildCaseSql,
  newRule,
  pfExampleConfig,
} from "@/lib/caseSqlBuilder";

const inputCls =
  "h-7 min-w-0 rounded-md border border-input bg-background px-2 text-[11px] outline-none focus:border-ring focus:ring-1 focus:ring-ring disabled:opacity-60";
const labelCls = "text-[10px] font-semibold uppercase tracking-wide text-muted-foreground";
const iconBtn =
  "inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30";

const blankConfig = () => ({
  base: { kind: "param", name: "" },
  fromRef: "",
  rules: [newRule()],
  otherwise: { method: METHOD_PERCENT, percent: "", amount: "" },
  alias: "result",
});

/** Method 1 / Method 2 picker + its value input (shared by WHEN rows and ELSE) */
const MethodInput = ({ spec, onChange, allowNone = false }) => (
  <>
    <select
      className={`${inputCls} w-[168px]`}
      value={spec.method}
      onChange={(e) => onChange({ method: Number(e.target.value) })}
    >
      <option value={METHOD_PERCENT}>Method 1 · % of base field</option>
      <option value={METHOD_FIXED}>Method 2 · fixed amount</option>
      {allowNone && <option value={METHOD_NONE}>No ELSE (empty / NULL)</option>}
    </select>

    {Number(spec.method) === METHOD_PERCENT && (
      <span className="inline-flex items-center gap-1">
        <input
          className={`${inputCls} w-20`}
          inputMode="decimal"
          placeholder="12"
          value={spec.percent ?? ""}
          onChange={(e) => onChange({ percent: e.target.value })}
        />
        <span className="text-[11px] text-muted-foreground">%</span>
      </span>
    )}

    {Number(spec.method) === METHOD_FIXED && (
      <input
        className={`${inputCls} w-24`}
        inputMode="decimal"
        placeholder="3000"
        value={spec.amount ?? ""}
        onChange={(e) => onChange({ amount: e.target.value })}
      />
    )}
  </>
);

const CaseBuilderPanel = ({ onApply, onClose, hasExisting = false }) => {
  const [config, setConfig] = useState(blankConfig);

  const { sql, errors } = useMemo(() => buildCaseSql(config), [config]);

  const patch = (partial) => setConfig((c) => ({ ...c, ...partial }));
  const patchBase = (partial) => setConfig((c) => ({ ...c, base: { ...c.base, ...partial } }));
  const patchOtherwise = (partial) => setConfig((c) => ({ ...c, otherwise: { ...c.otherwise, ...partial } }));
  const patchRule = (index, partial) =>
    setConfig((c) => ({ ...c, rules: c.rules.map((r, i) => (i === index ? { ...r, ...partial } : r)) }));
  const addRule = () => setConfig((c) => ({ ...c, rules: [...c.rules, newRule()] }));
  const removeRule = (index) => setConfig((c) => ({ ...c, rules: c.rules.filter((_, i) => i !== index) }));
  const moveRule = (index, dir) =>
    setConfig((c) => {
      const to = index + dir;
      if (to < 0 || to >= c.rules.length) return c;
      const rules = [...c.rules];
      [rules[index], rules[to]] = [rules[to], rules[index]];
      return { ...c, rules };
    });

  const baseLabel = config.base.name.trim()
    ? config.base.kind === "column"
      ? `c(${config.base.name.trim()})`
      : `\${${config.base.name.trim()}}`
    : "base field";

  return (
    <div
      className="space-y-3 border-b bg-background p-3 text-[11px]"
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault();
      }}
    >
      {/* header */}
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold text-foreground">CASE builder</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded border border-input px-2 py-0.5 text-[10px] text-muted-foreground hover:bg-muted"
            onClick={() => setConfig(pfExampleConfig())}
          >
            Load PF example
          </button>
          <button type="button" className={iconBtn} onClick={onClose} aria-label="Close CASE builder">
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* base field */}
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-12 flex flex-col gap-1 sm:col-span-5">
          <span className={labelCls}>Base field (condition and % use this)</span>
          <div className="flex gap-1">
            <select
              className={`${inputCls} w-[118px]`}
              value={config.base.kind}
              onChange={(e) => patchBase({ kind: e.target.value })}
            >
              <option value="param">Form value {"${ }"}</option>
              <option value="column">Table column c( )</option>
            </select>
            <input
              className={`${inputCls} flex-1`}
              placeholder="Basic Salary"
              value={config.base.name}
              onChange={(e) => patchBase({ name: e.target.value })}
            />
          </div>
        </div>
        <div className="col-span-12 flex flex-col gap-1 sm:col-span-4">
          <span className={labelCls}>From form {config.base.kind === "column" ? "(required)" : "(optional)"}</span>
          <input
            className={inputCls}
            placeholder="Employee@@HR"
            value={config.fromRef}
            onChange={(e) => patch({ fromRef: e.target.value })}
          />
        </div>
        <div className="col-span-12 flex flex-col gap-1 sm:col-span-3">
          <span className={labelCls}>Result name</span>
          <input
            className={inputCls}
            placeholder="pf_amount"
            value={config.alias}
            onChange={(e) => patch({ alias: e.target.value })}
          />
        </div>
      </div>

      {/* WHEN rows */}
      <div className="space-y-2">
        {config.rules.map((rule, i) => {
          const isText = rule.valueType === "text";
          return (
            <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-md border bg-muted/20 p-2">
              <span className="w-10 font-semibold text-violet-600">WHEN</span>
              <span className="max-w-[130px] truncate font-mono text-[10px] text-muted-foreground" title={baseLabel}>
                {baseLabel}
              </span>

              <select
                className={`${inputCls} w-[74px]`}
                value={rule.valueType}
                onChange={(e) => {
                  const valueType = e.target.value;
                  patchRule(i, {
                    valueType,
                    op: valueType === "text" && rule.op !== "=" && rule.op !== "<>" ? "=" : rule.op,
                  });
                }}
              >
                <option value="number">Number</option>
                <option value="text">Text</option>
              </select>

              <select
                className={`${inputCls} w-[142px]`}
                value={rule.op}
                onChange={(e) => patchRule(i, { op: e.target.value })}
              >
                {OPERATORS.filter((o) => !isText || o.value === "=" || o.value === "<>").map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              <input
                className={`${inputCls} w-24`}
                inputMode={isText ? "text" : "decimal"}
                placeholder={isText ? "value" : "15000"}
                value={rule.value}
                onChange={(e) => patchRule(i, { value: e.target.value })}
              />
              {!isText && rule.op === "between" && (
                <>
                  <span className="text-muted-foreground">and</span>
                  <input
                    className={`${inputCls} w-24`}
                    inputMode="decimal"
                    placeholder="50000"
                    value={rule.value2}
                    onChange={(e) => patchRule(i, { value2: e.target.value })}
                  />
                </>
              )}

              <span className="font-semibold text-violet-600">THEN</span>
              <MethodInput spec={rule} onChange={(p) => patchRule(i, p)} />

              <span className="ml-auto inline-flex items-center">
                <button type="button" className={iconBtn} disabled={i === 0} onClick={() => moveRule(i, -1)} aria-label="Move up">
                  <ChevronUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  disabled={i === config.rules.length - 1}
                  onClick={() => moveRule(i, 1)}
                  aria-label="Move down"
                >
                  <ChevronDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  className={`${iconBtn} hover:text-destructive`}
                  disabled={config.rules.length === 1}
                  onClick={() => removeRule(i)}
                  aria-label="Remove condition"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </span>
            </div>
          );
        })}

        <button
          type="button"
          className="inline-flex items-center gap-1 rounded border border-dashed border-input px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
          onClick={addRule}
        >
          <Plus className="size-3" /> Add WHEN condition
        </button>
        <p className="text-[10px] text-muted-foreground">
          Conditions are checked top to bottom; the first one that matches wins.
        </p>
      </div>

      {/* ELSE */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border bg-muted/20 p-2">
        <span className="w-10 font-semibold text-violet-600">ELSE</span>
        <MethodInput spec={config.otherwise} onChange={patchOtherwise} allowNone />
      </div>

      {/* preview */}
      <div>
        <span className={labelCls}>Generated SQL</span>
        {errors.length > 0 ? (
          <ul className="mt-1 list-disc space-y-0.5 rounded-md border border-destructive/30 bg-destructive/5 py-1.5 pl-6 pr-2 text-destructive">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        ) : (
          <pre className="mt-1 max-h-40 overflow-auto rounded-md border bg-muted/40 p-2 font-mono text-[11px] leading-5">
            {sql}
          </pre>
        )}
      </div>

      {/* actions */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {hasExisting && errors.length === 0 && (
          <span className="mr-auto text-[10px] text-amber-600">This replaces the SQL currently in the editor.</span>
        )}
        <button type="button" className="rounded-md border border-input px-3 py-1 text-[11px] hover:bg-muted" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          disabled={errors.length > 0}
          className="rounded-md bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground hover:bg-primary/80 disabled:pointer-events-none disabled:opacity-50"
          onClick={() => onApply(sql)}
        >
          Use this SQL
        </button>
      </div>
    </div>
  );
};

export default CaseBuilderPanel;