import React from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

export default function PercentageField({ name, label, required }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
            {label} {required && <span className="text-red-500">*</span>}
          </FormLabel>
          <FormControl>
            <div className="relative w-full">
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                className="flex h-8 min-h-8 py-0 w-full rounded-md border border-input bg-background pl-3 pr-7 text-sm text-foreground shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="0"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                %
              </span>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}