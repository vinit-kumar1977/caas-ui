import React from "react";
import { startOfDay } from "date-fns";
import { CalendarDays } from "lucide-react";

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";

const DatePickerField = ({
  control,
  name,
  label,
  required = false,
  placeholder = "Pick a date",
  style = "w-full",
  mode = "single",
  mainStyle = "",
  minDate,
  highlightDate,
  enableTime = false,
  showIcon = false,
  iconPosition = "left", // "left" | "right"
  disabled = false,
  readOnly = false,
}) => {
  const [open, setOpen] = React.useState(false);
  const iconOnLeft = showIcon && iconPosition === "left";
  const iconOnRight = showIcon && iconPosition !== "left";

  const parseDate = (dateInput) => {
    if (!dateInput) return null;
    if (dateInput instanceof Date) return Number.isNaN(dateInput.getTime()) ? null : dateInput;

    if (typeof dateInput === "string") {
      const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput);
      if (dateOnly) return new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3]);

      const local = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(dateInput);
      if (local) return new Date(+local[1], +local[2] - 1, +local[3], +local[4], +local[5], +(local[6] || 0));

      const parsed = new Date(dateInput);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    const parsed = new Date(dateInput);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const fieldSx = {
    width: "100%",
    "& .MuiPickersInputBase-root, & .MuiOutlinedInput-root": {
      height: 28,
      minHeight: 28,
      borderRadius: "var(--radius)",
      backgroundColor: "var(--background)",
      fontFamily: "inherit",
      fontSize: 12,
      paddingLeft: iconOnLeft ? "30px" : "4px",
      paddingRight: iconOnRight ? "30px" : "4px",
    },
    "& .MuiPickersSectionList-root, & .MuiOutlinedInput-input": {
      padding: 0,
      fontSize: 12,
      fontFamily: "inherit",
    },
    "& .MuiPickersOutlinedInput-notchedOutline, & .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--input)",
      borderWidth: "1px",
    },
    "& .MuiPickersInputBase-root:hover .MuiPickersOutlinedInput-notchedOutline, & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--input)",
    },
    "& .MuiPickersInputBase-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline, & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--ring)",
      borderWidth: "1px",
    },
    "& .MuiInputAdornment-root": { display: "none" },
  };

  const customSlotProps = {
    textField: {
      placeholder: placeholder,
      size: "small",
      className: `bg-background ${mainStyle}`,
      disabled: Boolean(disabled || readOnly),
      inputProps: { readOnly: Boolean(readOnly) },
      onClick: () => { if (!disabled && !readOnly) setOpen(true); },
    },
    popper: {
      sx: { zIndex: 999999 },
      modifiers: [
        {
          name: "preventOverflow",
          enabled: true,
          options: {
            boundary: "window",
            altAxis: true,
            padding: 8,
          },
        },
        {
          name: "flip",
          enabled: true,
          options: {
            fallbackPlacements: ["bottom-end", "top-start", "top-end"],
          },
        },
      ],
    },
    desktopPaper: {
      sx: {
        borderRadius: "8px",
        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.15)",
      },
    },
  };

  return (
    <div className={style}>
      <FormField
        control={control}
        name={name}
        render={({ field }) => {
          const isLocked = Boolean(disabled || readOnly);
          const value = field.value;
          const currentSelection = value ? parseDate(value) : null;
          
          const effectiveMinDate = minDate
            ? startOfDay(parseDate(minDate))
            : null;

          const handleDateChange = (newValue) => {
            if (isLocked) return;
            if (!newValue) {
              field.onChange(null);
              return;
            }

            const y = newValue.getFullYear();
            const m = String(newValue.getMonth() + 1).padStart(2, "0");
            const d = String(newValue.getDate()).padStart(2, "0");

            if (enableTime) {
              const hh = String(newValue.getHours()).padStart(2, "0");
              const mm = String(newValue.getMinutes()).padStart(2, "0");
              field.onChange(`${y}-${m}-${d}T${hh}:${mm}`);
            } else {
              field.onChange(`${y}-${m}-${d}`);
            }
          };

          return (
            <FormItem className="flex flex-col gap-0 space-y-0">
              {label && (
                <label className="text-[10px] font-medium text-start block text-foreground/90">
                  {label} {required && <span className="text-destructive">*</span>}
                </label>
              )}
              <FormControl>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <div className="relative w-full">
                  {enableTime ? (
                    <DateTimePicker
                      ampm
                      timeSteps={{ hours: 1, minutes: 1 }}
                      value={currentSelection}
                      onChange={handleDateChange}
                      disabled={isLocked}
                      minDateTime={minDate ? parseDate(minDate) : null}
                      sx={fieldSx}
                      slotProps={customSlotProps}
                      open={isLocked ? false : open}
                      onOpen={() => { if (!isLocked) setOpen(true); }}
                      onClose={() => setOpen(false)}
                    />
                  ) : (
                    <DatePicker
                      value={currentSelection}
                      onChange={handleDateChange}
                      disabled={isLocked}
                      minDate={effectiveMinDate}
                      sx={fieldSx}
                      slotProps={customSlotProps}
                      open={isLocked ? false : open}
                      onOpen={() => { if (!isLocked) setOpen(true); }}
                      onClose={() => setOpen(false)}
                    />
                  )}
                  {showIcon && (
                    <CalendarDays
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground ${
                        iconOnLeft ? "left-2.5" : "right-2.5"
                      }`}
                    />
                  )}
                  </div>
                </LocalizationProvider>
              </FormControl>
              <FormMessage className="text-xs" />
            </FormItem>
          );
        }}
      />
    </div>
  );
};

export default DatePickerField;