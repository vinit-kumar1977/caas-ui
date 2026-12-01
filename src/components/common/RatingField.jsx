import React, { useRef } from "react";
import { useFormContext } from "react-hook-form";
import { Star, Heart } from "lucide-react";
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { getRatingConfig } from "@/lib/fieldFormat";

export default function RatingField({ name, label, required, disabled, readOnly, config, helpText }) {
  const { control } = useFormContext();
  const valueAtPress = useRef(0);

  const { max: maxRating, icon: iconType, color: activeColor, allowHalf: allowHalfCfg } =
    getRatingConfig({ config });
  const allowHalf = allowHalfCfg && iconType !== "number";
  const locked = Boolean(disabled || readOnly);

  const valueFromEvent = (e, index) => {
    if (!allowHalf) return index;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    return e.clientX - left < width / 2 ? index - 0.5 : index;
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const current = Number(field.value) || 0;
        const shown = current;

        return (
          <FormItem className="flex flex-col gap-0 space-y-0 w-full">
            {label && (
              <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
                {label} {required && <span className="text-destructive">*</span>}
              </FormLabel>
            )}
            <div className="flex items-center gap-2">
              {Array.from({ length: maxRating }, (_, i) => {
                const index = i + 1;
                const fill = shown >= index ? 1 : allowHalf && shown >= index - 0.5 ? 0.5 : 0;
                const filled = fill > 0;
                const Icon = iconType === "heart" ? Heart : Star;

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={locked}
                    aria-label={`${index} of ${maxRating}`}
                    onPointerDown={() => {
                      valueAtPress.current = current;
                    }}
                    onClick={(e) => {
                      if (locked) return;
                      e.stopPropagation();
                      const next = valueFromEvent(e, index);
                      field.onChange(next === valueAtPress.current ? index - 1 : next);
                    }}
                    className={`focus:outline-none transition-transform ${
                      locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    }`}
                  >
                    {iconType === "number" ? (
                      <div
                        className={`w-9 h-9 flex items-center justify-center rounded-md border text-sm font-semibold ${
                          filled ? "text-white border-transparent" : "bg-muted text-muted-foreground border-input"
                        }`}
                        style={{ backgroundColor: filled ? activeColor : undefined }}
                      >
                        {index}
                      </div>
                    ) : (
                      <span className="relative inline-block" style={{ width: 26, height: 26 }}>
                        <Icon size={26} className="text-muted-foreground/40" style={{ fill: "none" }} />
                        {filled && (
                          <span
                            className="absolute inset-0 overflow-hidden"
                            style={{ width: fill === 0.5 ? "50%" : "100%" }}
                          >
                            <Icon size={26} style={{ color: activeColor, fill: activeColor }} />
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {helpText && <span className="text-xs text-muted-foreground">{helpText}</span>}
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}