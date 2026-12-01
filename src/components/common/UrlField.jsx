import React from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

export default function UrlField({
  name,
  label,
  required,
  disabled,
  readOnly,
  placeholder,
}) {
  const { control, trigger } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0 w-full">
          {label && (
            <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
              {label}{" "}
              {required && <span className="text-red-500">*</span>}
            </FormLabel>
          )}

          <FormControl>
            <div className="relative flex items-center w-full">
              <Input
                {...field}
                type="url"
                value={field.value || ""}
                placeholder={placeholder || "https://www.example.com"}
                disabled={disabled}
                readOnly={readOnly}
                className="bg-background focus-visible:ring-primary"
                onChange={(e) => {
                  field.onChange(e.target.value);
                  trigger(name);
                }}
              />
            </div>
          </FormControl>

          <FormMessage className="text-xs text-red-500 mt-1" />
        </FormItem>
      )}
    />
  );
}