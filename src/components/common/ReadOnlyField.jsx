import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const ReadOnlyField = ({ name, label, type, placeholder }) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0 w-full text-left">
          {label && (
            <label className="text-[11px] font-medium text-foreground/90 block">
              {label}{" "}
              <span className="text-[10px] text-muted-foreground ml-1">
                (Auto-calculated)
              </span>
            </label>
          )}

          <FormControl>
            <div className="flex items-center h-8 min-h-8 w-full rounded-md border border-input bg-background px-2 shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring">
              <Input
                {...field}
                value={field.value || ""}
                placeholder={placeholder || "Generated automatically"}
                disabled={true}
                className="h-8 min-h-8 flex-1 border-none bg-transparent p-0 text-sm text-foreground shadow-none focus-visible:ring-0 disabled:opacity-100 placeholder:text-muted-foreground"
              />
            </div>
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ReadOnlyField;