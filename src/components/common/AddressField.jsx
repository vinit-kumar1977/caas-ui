import React, { useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

const PIN_LENGTH = 6;
const isValidZip = (pin) => new RegExp(`^\\d{${PIN_LENGTH}}$`).test(String(pin ?? ""));

export default function AddressField({ name, label, required }) {
  const { control } = useFormContext();
  const [zipTouched, setZipTouched] = useState(false);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const address = field.value || {
          street: "",
          city: "",
          state: "",
          pin: "",
        };

        const handleChange = (key, value) => {
          field.onChange({
            ...address,
            [key]: value,
          });
        };

        // digits only, max 6 characters
        const handleZipChange = (e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, PIN_LENGTH);
          handleChange("pin", digits);
        };

        const showZipError = zipTouched && !!address.pin && !isValidZip(address.pin);

        return (
          <FormItem className="flex flex-col gap-0 space-y-0">
            <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
              <span>
                {label}{" "}
                {required && (
                  <span className="text-red-500">*</span>
                )}
              </span>
            </FormLabel>

            <FormControl>
              <div className="space-y-3">
                {/* Street Address */}
                <div>
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={address.street || ""}
                    onChange={(e) =>
                      handleChange("street", e.target.value)
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-12 sm:col-span-5">
                    <input
                      type="text"
                      placeholder="City"
                      value={address.city || ""}
                      onChange={(e) =>
                        handleChange("city", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-4">
                    <input
                      type="text"
                      placeholder="State"
                      value={address.state || ""}
                      onChange={(e) =>
                        handleChange("state", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={PIN_LENGTH}
                      placeholder="Pin Code"
                      value={address.pin || ""}
                      onChange={handleZipChange}
                      onBlur={() => setZipTouched(true)}
                      aria-invalid={showZipError}
                      className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 ${
                        showZipError
                          ? "border-red-500 focus-visible:ring-red-500"
                          : "border-input focus-visible:ring-primary"
                      }`}
                    />
                  </div>
                </div>

                {showZipError && (
                  <p className="text-sm font-medium text-red-500">
                    Zip code must be exactly {PIN_LENGTH} digits.
                  </p>
                )}
              </div>
            </FormControl>

            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}