import React from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { getMissingOptionValues } from "@/lib/optionUtils";

export default function RadioField({ name, label, options = [], required, warnMissingOption = false }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="space-y-3">
          <FormLabel>
            {label} {required && <span className="text-red-500">*</span>}
          </FormLabel>
          <FormControl>
            <div className="flex flex-col space-y-2">
              {options.map((option) => (
                <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    className="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                    value={option.value}
                    checked={field.value === option.value}
                    onChange={() => field.onChange(option.value)}
                  />
                  <span className="text-sm text-foreground">{option.label}</span>
                </label>
              ))}
            </div>
          </FormControl>
          {warnMissingOption && getMissingOptionValues(field.value, options).length > 0 && (
            <p className="text-[11px] text-amber-600">
              The selected option is no longer available. Please choose another one.
            </p>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}