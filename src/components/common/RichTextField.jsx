import React from "react";
import { useFormContext } from "react-hook-form";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

export default function RichTextField({ name, label, required, disabled, readOnly }) {
  const { control } = useFormContext();

  // Editor me kya kya options dikhane hain (Toolbar settings)
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link", "clean"], // clean button formatting hatane ke kaam aata hai
    ],
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0 w-full">
          {label && (
            <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
              {label} {required && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <FormControl>
            <div className={`rounded-md border border-input bg-background ${disabled || readOnly ? "opacity-60 pointer-events-none" : ""}`}>
              <ReactQuill
                theme="snow"
                value={field.value || ""}
                modules={modules}
                readOnly={disabled || readOnly}
                onChange={(content, delta, source, editor) => {
                  // Editor empty hone par '<p><br></p>' return karta hai, usko handle karna zaroori hai
                  // warna validation fail nahi hogi
                  const text = editor.getText().trim();
                  field.onChange(text ? content : "");
                }}
                className="[&_.ql-editor]:min-h-[150px] dark:[&_.ql-toolbar]:bg-muted dark:[&_.ql-editor]:text-foreground dark:[&_.ql-stroke]:stroke-foreground dark:[&_.ql-fill]:fill-foreground"
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}