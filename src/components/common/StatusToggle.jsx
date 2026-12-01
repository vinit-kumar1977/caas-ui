import React from "react";
import { useOptimisticToggle } from "@/hooks/useOptimisticToggle";

const normalize = (s, fallback) => String(s ?? fallback).toLowerCase();

export const StatusToggle = ({
    status,
    onToggle,
    disabled = false,
    showLabel = false,
    activeValue = "active",
    inactiveValue = "inactive",
    toggleKey,
}) => {
    const activeKey = normalize(activeValue);
    const { value: current, busy, commit } = useOptimisticToggle({
        value: normalize(status, inactiveValue),
        onCommit: onToggle,
        toggleKey,
    });

    const isActive = current === activeKey;

    const handleClick = (e) => {
        e.stopPropagation();
        if (busy || disabled) return;
        const next = isActive ? inactiveValue : activeValue;
        commit(normalize(next), next); 
    };

    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                role="switch"
                aria-checked={isActive}
                aria-label="Toggle status"
                disabled={disabled || busy}
                onClick={handleClick}
                className={`relative inline-flex h-[18px] w-8 shrink-0 items-center rounded-full transition-colors
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500
                    disabled:cursor-not-allowed disabled:opacity-50
                    ${isActive ? "bg-purple-600" : "bg-slate-300 dark:bg-slate-600"}`}
            >
                <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform
                        ${isActive ? "translate-x-[16px]" : "translate-x-[2px]"}`}
                />
            </button>
            {showLabel && (
                <span className={`text-[11px] font-semibold ${isActive ? "text-purple-700" : "text-slate-500"}`}>
                    {isActive ? "Active" : "Inactive"}
                </span>
            )}
        </div>
    );
};