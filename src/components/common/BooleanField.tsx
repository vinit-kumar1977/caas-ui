import React from "react";
import { useFormContext } from "react-hook-form";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";

const BooleanField = ({ name, label, required = false, disabled = false }) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0 w-full text-left">
          {label && (
            <label
              htmlFor={name}
              className="text-[10px] font-medium text-foreground/90 block"
            >
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}

          <FormControl>
            <div
              className={`
                flex items-center justify-between rounded-md border border-input bg-background px-1 h-7 min-h-7 shadow-sm 
transition-colors
                ${disabled ? "opacity-50 cursor-not-allowed bg-muted/50" : "hover:bg-accent/30"}
              `}
            >
              <span className="text-[11px] text-muted-foreground font-medium select-none">
                {field.value ? "Yes" : "No"}
              </span>

              <button
                type="button"
                id={name}
                role="switch"
                aria-checked={!!field.value}
                disabled={disabled}
                onClick={() => field.onChange(!field.value)}
                className={`
                                relative inline-flex h-4 w-8 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                                ${field.value ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}
                                ${disabled ? 'cursor-not-allowed' : ''}
                              `}
              >
                <span
                  className={`
                                  pointer-events-none block h-3 w-3 rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out
                                  ${field.value ? 'translate-x-4' : 'translate-x-0'}
                                `}
                />
              </button>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default BooleanField;