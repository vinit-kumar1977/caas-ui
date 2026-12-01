import React from "react";
import { useFormContext } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import Selection from "./Selection";

export default function TeamField({
  name,
  label,
  options = [],
  required,
  placeholder = "Select a team...",
  disabled = false,
  readOnly = false,
  isLoading = false,
  onLoadMore,
  hasMore = false,
  isFetchingMore = false,
  onSearch,
}) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          <label className="text-[11px] font-medium text-foreground/90 text-start block">
            {label} {required && <span className="text-destructive">*</span>}
          </label>
          <FormControl>
            <div className="relative group flex items-center">
              <Selection
                options={options}
                selected={field.value}
                setSelected={field.onChange}
                placeholder={placeholder}
                disabled={disabled}
                readOnly={readOnly}
                isLoading={isLoading}
                onLoadMore={onLoadMore}
                hasMore={hasMore}
                isFetchingMore={isFetchingMore}
                onSearch={onSearch}
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}