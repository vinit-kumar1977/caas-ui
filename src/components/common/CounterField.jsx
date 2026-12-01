import React from "react";
import { useFormContext } from "react-hook-form";
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from "@/components/ui/form";
import { Minus, Plus } from "lucide-react";

export default function CounterField({
    name,
    label,
    min = 0,
    max = 100,
    required,
}) {
    const { control } = useFormContext();

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className="flex flex-col gap-0 space-y-0">
                    <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
                        {label} {required && <span className="text-red-500">*</span>}
                    </FormLabel>

                    <FormControl>
                        <div className="flex items-center space-x-2">
                            <button
                                type="button"
                                onClick={() =>
                                    field.onChange(
                                        Math.max(min, (Number(field.value) || 0) - 1)
                                    )
                                }
                                className="flex h-8 min-h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 shrink-0 shadow-sm"
                            >
                                <Minus className="w-3.5 h-3.5" />
                            </button>

                            <input
                                type="number"
                                value={field.value || 0}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                                className="w-16 h-8 text-center border border-input rounded-md px-2 bg-background text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                min={min}
                                max={max}
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    field.onChange(
                                        Math.min(max, (Number(field.value) || 0) + 1)
                                    )
                                }
                                className="flex h-8 min-h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 shrink-0 shadow-sm"
                            >
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </FormControl>

                    <FormMessage />
                </FormItem>
            )}
        />
    );
}