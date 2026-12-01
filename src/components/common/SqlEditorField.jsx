import { useMemo, useRef, useState, useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";
import CaseBuilderPanel from "./CaseBuilderPanel";
import SqlHistoryPanel from "./SqlHistoryPanel";

/**
 * IDE-style editor for the field "Options SQL" / "Default SQL" (field type: "sql").
 * No extra dependency: a transparent <textarea> sits on top of a highlighted <pre>,
 * with a line-number gutter and a status bar.
 *
 * Understands the ERP template syntax used by the backend translator:
 *   t(Form@@Module)   form reference
 *   c(Field) r(Field) field reference (optionally alias.c(Field))
 *   ${Field Name}     placeholder bound at run time
 */

const KEYWORDS = new Set([
  "select", "from", "where", "and", "or", "not", "like", "ilike", "in", "is", "null", "as",
  "order", "by", "asc", "desc", "limit", "offset", "distinct", "group", "having", "join",
  "inner", "left", "right", "outer", "cross", "on", "between", "case", "when", "then", "else",
  "end", "true", "false", "exists",
]);

const FUNCTIONS = new Set([
  "cast", "count", "sum", "min", "max", "avg", "lower", "upper", "trim", "ltrim", "rtrim",
  "coalesce", "concat", "length", "substring", "round", "nullif", "abs", "ceil", "floor",
]);

const TOKEN_RE = new RegExp(
  [
    "(?<str>'(?:[^'\\\\]|\\\\.|'')*'?)",
    "(?<param>\\$\\{[^}\\n]*\\}?)", 
    "(?<tref>\\bt\\([^()\\n]*\\)?)", 
    "(?<cref>\\b[cr]\\([^()\\n]*\\)?)", 
    "(?<num>\\b\\d+(?:\\.\\d+)?\\b)",
    "(?<word>[A-Za-z_][A-Za-z0-9_]*)",
    "(?<punct>[(),.*=<>!%+\\-/;])",
  ].join("|"),
  "g"
);

const STYLE = {
  kw: { color: "#7c3aed", fontWeight: 600 },
  fn: { color: "#0284c7" },
  str: { color: "#059669" },
  param: { color: "#d97706", fontWeight: 600 },
  tref: { color: "#e11d48", fontWeight: 600 },
  cref: { color: "#2563eb" },
  num: { color: "#ea580c" },
  punct: { color: "#94a3b8" },
};

/** highlight one line -> array of React nodes */
const highlightLine = (line, keyPrefix) => {
  const out = [];
  let last = 0;
  let i = 0;
  for (const m of line.matchAll(TOKEN_RE)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const g = m.groups;
    let cls = null;
    if (g.str !== undefined) {
      const parts = g.str.split(/(\$\{[^}]*\}?)/g);
      out.push(
        <span key={`${keyPrefix}-${i++}`} style={STYLE.str}>
          {parts.map((p, pi) =>
            p.startsWith("${") ? (
              <span key={pi} style={STYLE.param}>{p}</span>
            ) : (
              p
            )
          )}
        </span>
      );
      last = m.index + m[0].length;
      continue;
    }
    if (g.param !== undefined) cls = STYLE.param;
    else if (g.tref !== undefined) cls = STYLE.tref;
    else if (g.cref !== undefined) cls = STYLE.cref;
    else if (g.num !== undefined) cls = STYLE.num;
    else if (g.word !== undefined) {
      const w = g.word.toLowerCase();
      if (KEYWORDS.has(w)) cls = STYLE.kw;
      else if (FUNCTIONS.has(w) && line[m.index + m[0].length] === "(") cls = STYLE.fn;
    } else if (g.punct !== undefined) cls = STYLE.punct;

    out.push(
      cls ? (
        <span key={`${keyPrefix}-${i++}`} style={cls}>{m[0]}</span>
      ) : (
        m[0]
      )
    );
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
};

/** quick structural problems, shown in the status bar (the server stays the real validator) */
const lint = (sql) => {
  const text = sql.trim();
  if (!text) return null;
  if (!/^select\b/i.test(text)) return "Only SELECT queries are allowed";
  let paren = 0;
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "'") inStr = !inStr;
    else if (!inStr && ch === "(") paren++;
    else if (!inStr && ch === ")") paren--;
    if (paren < 0) return "Unmatched )";
  }
  if (inStr) return "Unclosed string";
  if (paren > 0) return "Unclosed (";
  if ((text.match(/\$\{/g) || []).length !== (text.match(/\$\{[^}]*\}/g) || []).length) {
    return "Unclosed ${...} placeholder";
  }
  if (/\bfrom\b/i.test(text) && !/\bfrom\s+t\(/i.test(text)) return "Use  from t(Form@@Module)";
  return null;
};

const PAIRS = { "(": ")", "[": "]", "{": "}", "'": "'" };
const CLOSERS = new Set([")", "]", "}", "'"]);
const INDENT = "  ";

const LINE_H = 20; 

const SqlEditorField = ({
  name,
  label,
  required = false,
  readOnly = false,
  disabled = false,
  placeholder,
  rows = 6,
  history = [], 
}) => {
  const { control } = useFormContext();
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const [caret, setCaret] = useState({ line: 1, col: 1 });
  const [focused, setFocused] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const locked = readOnly || disabled;

  const syncScroll = useCallback(() => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  }, []);

  const updateCaret = useCallback(() => {
    const ta = taRef.current;
    if (!ta) return;
    const before = ta.value.slice(0, ta.selectionStart);
    const lines = before.split("\n");
    setCaret({ line: lines.length, col: lines[lines.length - 1].length + 1 });
  }, []);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const value = field.value || "";

        /** replace [start,end) with text and put the selection at [selStart,selEnd] */
        const edit = (start, end, text, selStart, selEnd = selStart) => {
          const next = value.slice(0, start) + text + value.slice(end);
          field.onChange(next);
          requestAnimationFrame(() => {
            const ta = taRef.current;
            if (!ta) return;
            ta.setSelectionRange(selStart, selEnd);
            updateCaret();
          });
        };

        const onKeyDown = (e) => {
          if (locked) return;
          const ta = e.currentTarget;
          const { selectionStart: s, selectionEnd: en } = ta;
          const hasSel = s !== en;

          if (e.key === "Tab") {
            e.preventDefault();
            const multi = value.slice(s, en).includes("\n");
            if (!multi && !e.shiftKey) return edit(s, en, INDENT, s + INDENT.length);
            const lineStart = value.lastIndexOf("\n", s - 1) + 1;
            const block = value.slice(lineStart, en);
            const lines = block.split("\n");
            const changed = lines.map((l) =>
              e.shiftKey ? l.replace(new RegExp(`^( {1,${INDENT.length}}|\\t)`), "") : INDENT + l
            );
            const text = changed.join("\n");
            const delta = text.length - block.length;
            const firstDelta = changed[0].length - lines[0].length;
            return edit(lineStart, en, text, Math.max(lineStart, s + firstDelta), en + delta);
          }

          if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            const lineStart = value.lastIndexOf("\n", s - 1) + 1;
            const indent = (value.slice(lineStart, s).match(/^[ \t]*/) || [""])[0];
            const ins = "\n" + indent;
            return edit(s, en, ins, s + ins.length);
          }

          if (PAIRS[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const close = PAIRS[e.key];
            if (e.key === "'" && !hasSel && /\w/.test(value[s - 1] || "")) return;
            e.preventDefault();
            if (hasSel) return edit(s, en, e.key + value.slice(s, en) + close, s + 1, en + 1);
            if (e.key === "'" && value[s] === "'") return edit(s, s, "", s + 1);
            return edit(s, s, e.key + close, s + 1);
          }

          if (CLOSERS.has(e.key) && !hasSel && value[s] === e.key) {
            e.preventDefault();
            return edit(s, s, "", s + 1);
          }

          if (e.key === "Backspace" && !hasSel && s > 0) {
            const a = value[s - 1];
            if (PAIRS[a] && PAIRS[a] === value[s]) {
              e.preventDefault();
              return edit(s - 1, s + 1, "", s - 1);
            }
          }
        };

        const lines = value.split("\n");
        const lineCount = Math.max(lines.length, rows);
        const error = lint(value);
        const params = [...new Set([...value.matchAll(/\$\{([^}\n]+)\}/g)].map((m) => m[1].trim()))];

        return (
          <FormItem className="flex flex-col gap-0 space-y-0">
            {label && (
              <label
                htmlFor={name}
                className="text-[11px] font-medium text-foreground/90 text-start block"
              >
                {label} {required && <span className="text-destructive">*</span>}
              </label>
            )}

            <div
              className={`mt-0.5 overflow-hidden rounded-md border bg-background ${
                focused ? "border-ring ring-1 ring-ring" : "border-input"
              } ${locked ? "opacity-70" : ""}`}
            >
              {/* title bar */}
              <div className="flex items-center justify-between border-b bg-muted/60 px-2 py-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="font-semibold">SQL</span>
                  {!locked && (
                    <button
                      type="button"
                      onClick={() => setBuilderOpen((o) => !o)}
                      className="rounded border border-input bg-background px-1.5 py-0.5 text-[10px] font-medium normal-case text-foreground hover:bg-muted"
                    >
                      {builderOpen ? "Hide CASE builder" : "CASE builder"}
                    </button>
                  )}
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setHistoryOpen((o) => !o)}
                      className="rounded border border-input bg-background px-1.5 py-0.5 text-[10px] font-medium normal-case text-foreground hover:bg-muted"
                    >
                      {historyOpen
                        ? "Hide history"
                        : `History · ${history.length - 1} ${history.length - 1 === 1 ? "edit" : "edits"}`}
                    </button>
                  )}
                </span>
                <span className="normal-case">Tab = indent · brackets &amp; quotes auto-close</span>
              </div>

              {/* CASE WHEN builder (Method 1 = % of base, Method 2 = fixed amount) */}
              {builderOpen && !locked && (
                <CaseBuilderPanel
                  hasExisting={Boolean(value.trim())}
                  onClose={() => setBuilderOpen(false)}
                  onApply={(generated) => {
                    field.onChange(generated);
                    setBuilderOpen(false);
                  }}
                />
              )}

              {/* original SQL + every saved edit */}
              {historyOpen && history.length > 0 && (
                <SqlHistoryPanel
                  history={history}
                  current={value}
                  canRestore={!locked}
                  onRestore={(sql) => field.onChange(sql)}
                  onClose={() => setHistoryOpen(false)}
                />
              )}

              {/* editor body */}
              <div
                className="relative flex bg-muted/20 font-mono text-[12px] leading-5"
                style={{ height: `${rows * LINE_H + 16}px`, minHeight: 96, resize: "vertical", overflow: "hidden" }}
              >
                <div
                  ref={gutterRef}
                  aria-hidden
                  className="select-none overflow-hidden border-r bg-muted/50 py-2 pl-2 pr-2 text-right text-muted-foreground"
                  style={{ minWidth: 36 }}
                >
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i} className={caret.line === i + 1 && focused ? "text-foreground font-semibold" : ""}>
                      {i + 1}
                    </div>
                  ))}
                </div>

                <div className="relative min-w-0 flex-1">
                  <pre
                    ref={preRef}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-2 font-mono text-[12px] leading-5"
                  >
                    {value ? (
                      lines.map((l, i) => (
                        <div key={i} style={{ minHeight: LINE_H }}>
                          {highlightLine(l, i)}
                        </div>
                      ))
                    ) : (
                      <span className="text-muted-foreground/70">{placeholder}</span>
                    )}
                  </pre>

                  <FormControl>
                    <textarea
                      id={name}
                      ref={(el) => {
                        taRef.current = el;
                        field.ref?.(el);
                      }}
                      name={field.name}
                      value={value}
                      readOnly={readOnly}
                      disabled={disabled}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      wrap="off"
                      style={{ color: "transparent", WebkitTextFillColor: "transparent", caretColor: "#6d28d9", background: "transparent", boxShadow: "none", border: 0 }}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        updateCaret();
                      }}
                      onBlur={() => {
                        setFocused(false);
                        field.onBlur?.();
                      }}
                      onFocus={() => {
                        setFocused(true);
                        updateCaret();
                      }}
                      onKeyDown={onKeyDown}
                      onKeyUp={updateCaret}
                      onClick={updateCaret}
                      onSelect={updateCaret}
                      onScroll={syncScroll}
                      className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre border-0 bg-transparent p-2 font-mono text-[12px] leading-5 caret-foreground outline-none selection:bg-primary/25 [field-sizing:fixed]"
                    />
                  </FormControl>
                </div>
              </div>

              {/* status bar */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t bg-muted/60 px-2 py-1 text-[10px] text-muted-foreground">
                <span>Ln {caret.line}, Col {caret.col}</span>
                <span>{value.length}/2000</span>
                {params.length > 0 && (
                  <span className="flex flex-wrap items-center gap-1">
                    <span>Depends on:</span>
                    {params.map((p) => (
                      <span
                        key={p}
                        className="rounded bg-amber-500/15 px-1 font-mono text-amber-700 dark:text-amber-300"
                      >
                        {p}
                      </span>
                    ))}
                  </span>
                )}
                <span className={`ml-auto ${error ? "text-destructive" : value.trim() ? "text-emerald-600" : ""}`}>
                  {error ? `⚠ ${error}` : value.trim() ? "✓ Looks valid" : ""}
                </span>
              </div>
            </div>

            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default SqlEditorField;