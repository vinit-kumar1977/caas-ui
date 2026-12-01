import React from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")); // 00..59, every minute

const parse = (value) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(value || "");
  if (!match) return { h: "", m: "", p: "AM" };
  const h24 = Number(match[1]);
  return {
    h: String(h24 % 12 || 12).padStart(2, "0"),
    m: match[2],
    p: h24 >= 12 ? "PM" : "AM",
  };
};

const build = ({ h, m, p }) => {
  if (!h) return "";
  let h24 = Number(h) % 12;
  if (p === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${m || "00"}`;
};

const selectCls =
  "h-8 min-h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export default function TimeField({ name, label, required, disabled = false, readOnly = false }) {
  const { control } = useFormContext();
  const locked = disabled || readOnly;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const parts = parse(field.value);
        const update = (patch) => field.onChange(build({ ...parts, ...patch }));

        return (
          <FormItem className="flex flex-col gap-0 space-y-0">
            <label className="text-[11px] font-medium text-foreground/90 text-start block">
              {label} {required && <span className="text-destructive">*</span>}
            </label>
            <FormControl>
              <div className="flex items-center gap-1.5">
                <select
                  disabled={locked}
                  value={parts.h}
                  onChange={(e) => update({ h: e.target.value })}
                  className={`${selectCls} w-16`}
                  aria-label="Hour"
                >
                  <option value="">hh</option>
                  {HOURS.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <span className="font-semibold text-muted-foreground">:</span>
                <select
                  disabled={locked}
                  value={parts.m}
                  onChange={(e) => update({ m: e.target.value, h: parts.h || "12" })}
                  className={`${selectCls} w-16`}
                  aria-label="Minute"
                >
                  <option value="">mm</option>
                  {MINUTES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select
                  disabled={locked}
                  value={parts.p}
                  onChange={(e) => update({ p: e.target.value })}
                  className={`${selectCls} w-[4.25rem]`}
                  aria-label="AM or PM"
                >
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}