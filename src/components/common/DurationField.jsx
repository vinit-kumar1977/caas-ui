import React from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";

export default function DurationField({ name, label, required }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const totalMinutes = Number(field.value) || 0;
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        const handleHoursChange = (e) => {
          const newHours = Number(e.target.value) || 0;
          field.onChange(newHours * 60 + minutes);
        };

        const handleMinutesChange = (e) => {
          const newMinutes = Number(e.target.value) || 0;
          field.onChange(hours * 60 + newMinutes);
        };

        return (
          <FormItem className="flex flex-col gap-0 space-y-0">
            {label && (
              <label className="text-[11px] font-medium text-foreground/90 text-start block">
                {label} {required && <span className="text-destructive">*</span>}
              </label>
            )}
            <FormControl>
              <div className="flex items-center space-x-2">
                <div className="flex items-center border border-input bg-background rounded-md px-2 h-8 min-h-8 shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring">
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={hours || ""}
                    onChange={handleHoursChange}
                    className="w-10 h-full text-center bg-transparent border-none focus:outline-none focus:ring-0 text-sm text-foreground [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs text-muted-foreground font-medium">hrs</span>
                </div>

                <span className="text-muted-foreground font-medium">:</span>

                <div className="flex items-center border border-input bg-background rounded-md px-2 h-8 min-h-8 shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    placeholder="0"
                    value={minutes || ""}
                    onChange={handleMinutesChange}
                    className="w-10 h-full text-center bg-transparent border-none focus:outline-none focus:ring-0 text-sm text-foreground [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs text-muted-foreground font-medium">mins</span>
                </div>
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}