import { useFormContext } from "react-hook-form";
import CurrencyInputOriginal from "react-currency-input-field";
const CurrencyInput = CurrencyInputOriginal.default || CurrencyInputOriginal;
 
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
 
const CurrencyField = ({
  name,
  label,
  required = false,
  placeholder = "0.00",
  disabled = false,
  prefix = "₹",
  decimalsLimit = 2,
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
              className="text-[11px] font-medium text-foreground/90 text-start block"
            >
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}
 
          <FormControl>
            <div className="relative">
              <CurrencyInput
                id={name}
                name={name}
                placeholder={placeholder}
                value={field.value}
                disabled={disabled}
                decimalsLimit={decimalsLimit}
                prefix={prefix}
                onValueChange={(value) => {
                  field.onChange(value);
                }}
                className="flex w-full rounded-md border border-input bg-background text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 h-8 min-h-8 py-0 px-2 text-sm"
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
 
export default CurrencyField;