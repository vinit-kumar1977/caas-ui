import { useFormContext } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

const TextareaSec = ({
  name,
  label,
  required = false,
  readOnly = false,
  placeholder,
  disabled = false,
  rows = 2,
}) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          {label && (
            <label
              htmlFor={name}
              className="text-[10px] font-medium text-start block text-foreground/90"
            >
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}

          <FormControl>
            <Textarea
              id={name}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              rows={rows}
              {...field}
              value={field.value || ""} 
              className={`w-full md:text-[11px] resize-y [field-sizing:fixed] min-h-[48px] px-1 py-1 text-[11px] rounded placeholder:text-muted-foreground bg-background text-[11px] border border-input rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                readOnly ? "bg-muted cursor-not-allowed opacity-70" : ""
              }`}
            />
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextareaSec;