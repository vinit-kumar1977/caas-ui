import React, { useEffect, useState } from "react";
import { format, isValid } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const DateRangePicker = ({ value, onChange, placeholder = "Select Date Range", disableFuture = false, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const getLabel = () => {
    const from = value?.from;
    const to = value?.to;
    if (from && to && isValid(from) && isValid(to)) {
      return `${format(from, "MMM d, yyyy")} - ${format(to, "MMM d, yyyy")}`;
    }
    if (from && isValid(from)) return format(from, "MMM d, yyyy");
    return placeholder;
  };

  const isDisabled = (date) => {
    if (!disableFuture) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("flex h-8 min-h-8 w-auto min-w-36 items-center gap-1 px-2 py-0 text-left font-normal", !value && "text-muted-foreground", className)}
        >
          <CalendarIcon className="h-4 w-4" />
          <span>{getLabel()}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" side="bottom" sideOffset={6} collisionPadding={16} className="flex w-auto flex-col p-0">
        <div className="flex-1 overflow-y-auto">
          <Calendar mode="range" selected={tempValue} onSelect={setTempValue} disabled={isDisabled} numberOfMonths={2} />
        </div>

        <div className="flex justify-end gap-2 border-t bg-background p-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTempValue(undefined);
              onChange(null);
            }}
          >
            Reset
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTempValue(value);
              setIsOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!tempValue?.from || !tempValue?.to}
            onClick={() => {
              onChange(tempValue);
              setIsOpen(false);
            }}
          >
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DateRangePicker;