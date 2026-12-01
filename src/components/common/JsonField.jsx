import React from "react";
import { useFormContext } from "react-hook-form";
import JsonView from "react18-json-view";
import "react18-json-view/src/style.css"; 

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

const JsonField = ({ name, label, required = false, disabled = false }) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        let jsonData = {};
        const isString = typeof field.value === "string";

        try {
          jsonData = isString ? JSON.parse(field.value) : field.value || {};
        } catch (e) {
          jsonData = {};
        }

        const handleChange = (updatedData) => {
          field.onChange(isString ? JSON.stringify(updatedData) : updatedData);
        };

        return (
          <FormItem className="flex flex-col gap-0 space-y-0 w-full text-left">
            {label && (
              <label className="text-[11px] font-medium text-foreground/90 text-start block">
                {label} {required && <span className="text-destructive">*</span>}
              </label>
            )}

            <FormControl>
              <div className="border rounded-md p-4 bg-background overflow-auto max-h-[300px]">
                <JsonView
                  src={jsonData}
                  theme="default"
                  name={false}
                  displayDataTypes={false}
                  displayObjectSize={false}
                  enableClipboard={false}
                  // onEdit, onAdd, onDelete callbacks bilkul original jaise kaam karte hain
                  onEdit={disabled ? false : (edit) => handleChange(edit.updated_src)}
                  onAdd={disabled ? false : (add) => handleChange(add.updated_src)}
                  onDelete={disabled ? false : (del) => handleChange(del.updated_src)}
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default JsonField;