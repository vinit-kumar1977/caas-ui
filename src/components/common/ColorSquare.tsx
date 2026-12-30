import React, { useRef } from "react";
import { useFormContext } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";

export default function ColorSquare({
  name,
  label,
  required = false,
  description,
  defaultColor = "#2563EB",
}) {
  const { control } = useFormContext();
  const colorInputRef = useRef(null);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const colorValue = field.value || defaultColor;

        return (
          <FormItem className="flex flex-col items-start space-y-0.5">
            {/* Label */}
            <label
              htmlFor={name}
              className="text-[11px] font-medium text-foreground/90 block"
            >
              {label}{" "}
              {required && (
                <span className="text-destructive">*</span>
              )}
            </label>

            <div className="relative">
              {/* Hidden native color input */}
              <input
                ref={colorInputRef}
                id={name}
                type="color"
                value={colorValue}
                onChange={(e) => field.onChange(e.target.value)}
                className="absolute opacity-0 pointer-events-none w-0 h-0"
              />

              {/* Square color button */}
              <FormControl>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => colorInputRef.current?.click()}
                  className="w-10 h-10 flex items-center justify-center p-1 rounded bg-muted/20 hover:bg-muted/50 border transition-colors shadow-sm"
                  aria-label={`Select ${label || "color"}`}
                >
                  <span
                    className="w-full h-full rounded-lg border border-black/10 shadow-inner"
                    style={{
                      backgroundColor: colorValue,
                    }}
                  />
                </Button>
              </FormControl>
            </div>

            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}