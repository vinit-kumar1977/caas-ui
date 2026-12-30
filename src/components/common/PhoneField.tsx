import { useFormContext } from "react-hook-form";
import "react-phone-number-input/style.css";
import PhoneInputOriginal from "react-phone-number-input";
const PhoneInput = PhoneInputOriginal.default || PhoneInputOriginal;

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

const PhoneField = ({
  name,
  label,
  required = false,
  placeholder = "Enter phone number",
  disabled = false,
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
            <div className="relative flex items-center">
              <PhoneInput
                id={name}
                placeholder={placeholder}
                value={field.value}
                onChange={field.onChange}
                disabled={disabled}
                international
                defaultCountry="IN"
                className="flex h-8 min-h-8 py-0 px-2 w-full rounded-md border border-input bg-background text-foreground text-sm shadow-sm transition-colors focus-within:outline-none focus-within:ring-1 focus-within:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:focus:outline-none [&_.PhoneInputInput]:focus:ring-0 [&_.PhoneInputInput]:focus:border-transparent [&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:h-full"
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default PhoneField;