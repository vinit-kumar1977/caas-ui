import * as React from "react";
import { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { format } from 'date-fns';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { CheckIcon, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { resolveIcon } from "@/lib/resolveIcon";

function Selection({
  options = [],
  selected,
  setSelected,
  placeholder = "Select...",
  isMulti = false,
  mainStyle = "",
  maxCount = 2,
  disabled = false,
  readOnly = false,
  cateText = 15,
  isLoading = false,
  onLoadMore,
  hasMore = false,
  isFetchingMore = false,
  onSearch,
  icon,
  isPreview = false,
  previewFieldType = "text",
}) {
  const LeadingIcon = resolveIcon(icon);
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [cachedOptions, setCachedOptions] = useState([]);

  const containerRef = useRef(null);
  const dropdownRef = useRef(null);
  const [menuStyle, setMenuStyle] = useState(null);

  const isNonEditable = Boolean(disabled || readOnly);

  const previewDateTime = (fmt) => {
    try {
      return format(new Date(), fmt);
    } catch {
      return '-';
    }
  };

  useEffect(() => {
    if (isNonEditable && open) {
      setOpen(false);
    }
  }, [isNonEditable, open]);

  const updatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const MENU_MAX_H = 300;
    const GAP = 4;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < MENU_MAX_H && rect.top > spaceBelow;
    setMenuStyle({
      position: "fixed",
      left: rect.left,
      minWidth: rect.width,
      maxWidth: Math.max(rect.width, Math.min(320, window.innerWidth - rect.left - 8)),
      ...(openUp
        ? { bottom: window.innerHeight - rect.top + GAP }
        : { top: rect.bottom + GAP }),
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const insideTrigger = containerRef.current?.contains(event.target);
      const insideMenu = dropdownRef.current?.contains(event.target);
      if (!insideTrigger && !insideMenu) {
        setOpen(false);
        setSearchValue("");
        if (onSearch) onSearch("");
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, onSearch]);

  useEffect(() => {
    if (options && options.length > 0) {
      setCachedOptions((prev) => {
        const newCache = [...prev];
        options.forEach((opt) => {
          const isSelected = isMulti
            ? Array.isArray(selected) && selected.includes(opt.value)
            : selected === opt.value;

          if (isSelected && !newCache.some((c) => c.value === opt.value)) {
            newCache.push(opt);
          }
        });
        return newCache;
      });
    }
  }, [options, selected, isMulti]);

  const truncateText = (text = "", limit = cateText) => {
    return text.length > limit ? text.substring(0, limit) + "..." : text;
  };

  const visibleOptions = (options || []).filter((o) => {
    if (!o) return false;
    if (onSearch) return true; 
    const text = String(o.label ?? o.value ?? "").toLowerCase();
    return text.includes(searchValue.trim().toLowerCase());
  });

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const selectedIdx = isMulti ? -1 : visibleOptions.findIndex((o) => o.value === selected);
    setActiveIndex(searchValue ? 0 : Math.max(selectedIdx, 0));
  }, [open, searchValue]);

  useEffect(() => {
    if (!open) return;
    dropdownRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, searchValue]);

  const focusTrigger = () => {
    setTimeout(() => {
      containerRef.current?.querySelector('button[role="combobox"]')?.focus();
    }, 0);
  };

  const handleMenuKeyDown = (e) => {
    const count = visibleOptions.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      if (count) setActiveIndex((i) => (i + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      if (count) setActiveIndex((i) => (i - 1 + count) % count);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (count) setActiveIndex(count - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      const opt = visibleOptions[activeIndex];
      if (opt) handleSelect(opt);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setSearchValue("");
      if (onSearch) onSearch("");
      focusTrigger();
    } else if (e.key === "Tab") {
      setOpen(false);
      setSearchValue("");
      if (onSearch) onSearch("");
    }
  };

  const handleSelect = (option) => {
    if (readOnly || disabled) return;

    setCachedOptions((prev) => {
      if (!prev.some((item) => item.value === option.value)) {
        return [...prev, option];
      }
      return prev;
    });

    if (isMulti) {
      const currentSelected = Array.isArray(selected) ? selected : [];
      if (currentSelected.includes(option.value)) {
        setSelected(currentSelected.filter((s) => s !== option.value));
      } else {
        setSelected([...currentSelected, option.value]);
      }
    } else {
      if (selected === option.value) {
        setSelected("");
      } else {
        setSelected(option.value);
      }
      setOpen(false);
      focusTrigger();
      setSearchValue("");
      if (onSearch) onSearch("");
    }
  };

  const handleScroll = (e) => {
    const target = e.currentTarget;
    const isBottom =
      Math.ceil(target.scrollTop) + target.clientHeight >= target.scrollHeight - 50;

    if (isBottom && hasMore && !isFetchingMore && !isLoading && onLoadMore) {
      onLoadMore();
    }
  };

  useEffect(() => {
    if (!open || !menuStyle || !hasMore || isFetchingMore || isLoading || !onLoadMore) return;
    if (visibleOptions.length === 0) return;
    const list = dropdownRef.current?.querySelector('[data-slot="command-list"]');
    if (!list) return;
    if (list.scrollHeight <= list.clientHeight) {
      onLoadMore();
    }
  }, [open, menuStyle, hasMore, isFetchingMore, isLoading, onLoadMore, visibleOptions.length]);

  const handleSearchChange = (val) => {
    setSearchValue(val);
    if (onSearch) {
      onSearch(val);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", mainStyle)}>
      <Button
        type="button"
        variant="outline"
        role="combobox"
        disabled={disabled || (isLoading && !open)}
        aria-readonly={readOnly}
        aria-expanded={open}
        onClick={() => {
          if (!isNonEditable) {
            setOpen(!open);
          }
        }}
        onKeyDown={(e) => {
          if (isNonEditable) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "w-full flex items-center justify-between h-6.5 min-h-7 px-2 py-0 bg-background font-normal",
          readOnly && "bg-muted/60 text-muted-foreground cursor-not-allowed hover:bg-muted/60"
        )}
      >
        {isLoading && !open ? (
          <div className="flex items-center justify-center w-full h-full">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {LeadingIcon && React.createElement(LeadingIcon, { className: "h-4 w-4 mr-1.5 shrink-0 text-muted-foreground" })}
            <div className="flex flex-wrap items-center gap-1 flex-1 overflow-hidden text-left">
              {isMulti ? (
                Array.isArray(selected) && selected.length > 0 ? (
                  <>
                    {selected.slice(0, maxCount).map((value) => {
                      const option =
                        options?.find((o) => o.value === value) ||
                        cachedOptions.find((o) => o.value === value);
                      if (!option) return null;

                      return (
                        <Badge
                          key={value}
                          className="me-0 text-[11px] px-1 py-0 font-medium whitespace-nowrap"
                        >
                          {truncateText(option.label)}
                        </Badge>
                      );
                    })}

                    {selected.length > maxCount && (
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-1.5 py-0 bg-muted text-muted-foreground"
                      >
                        +{selected.length - maxCount}
                      </Badge>
                    )}
                  </>
                ) : (
                  <span className="text-[12px] text-muted-foreground">{placeholder}</span>
                )
              ) : selected ? (
                (() => {
                  const selectedOption =
                    options?.find((o) => o.value === selected) ||
                    cachedOptions.find((o) => o.value === selected);

                  if (!selectedOption)
                    return <span className="text-[12px] text-muted-foreground">{placeholder}</span>;

                  const isLong = selectedOption.label.length > cateText;

                  return (
                    <Tooltip delayDuration={300}>
                      <TooltipTrigger asChild>
                        <span className="text-[11px] truncate w-full block">
                          {truncateText(selectedOption.label)}
                        </span>
                      </TooltipTrigger>
                      {isLong && (
                        <TooltipContent>
                          <p>{selectedOption.label}</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  );
                })()
              ) : (
                <span className="text-[12px] text-muted-foreground">{placeholder}</span>
              )}
            </div>

            <ChevronDown className="h-4 w-4 opacity-50 shrink-0 ml-2 text-foreground" />
          </>
        )}
      </Button>
        {isPreview && selected && (
            previewFieldType == "date" || previewFieldType == "datetime" || previewFieldType == "time" ? (
              <p className="text-[10px] text-muted-foreground">Preview: <span className="font-medium">{previewDateTime(selected)}</span></p>
            ) : null
        )}
      {open && !isNonEditable && menuStyle && createPortal(
        <div
          ref={dropdownRef}
          style={menuStyle}
          className="z-[9999] w-max bg-popover text-popover-foreground border border-border rounded-md shadow-md outline-none animate-in fade-in-0 zoom-in-95 overflow-hidden"
        >
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search..."
              value={searchValue}
              onValueChange={handleSearchChange}
              onKeyDown={handleMenuKeyDown}
              autoFocus
              className="border-none text-[11px] h-7 focus:ring-0 focus:outline-none focus:border-none shadow-none outline-none ring-0 w-full bg-transparent"
            />
            <CommandList onScroll={handleScroll} className="max-h-56 overflow-y-auto">
              {isLoading ? (
                <div className="py-6 flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <CommandEmpty>No result found.</CommandEmpty>

                  <CommandGroup>
                    {visibleOptions.map((option, idx) => (
                      <CommandItem
                        key={option.value}
                        value={option.label || option.value || ""}
                        onSelect={() => handleSelect(option)}
                        onMouseMove={() => idx !== activeIndex && setActiveIndex(idx)}
                        data-active={idx === activeIndex ? "true" : "false"}
                        className={cn(
                          "cursor-pointer whitespace-normal text-[11px] break-words leading-snug",
                          idx !== activeIndex && "hover:bg-accent hover:text-accent-foreground"
                        )}
                        style={idx === activeIndex ? { backgroundColor: "rgba(124, 58, 237, 0.18)" } : undefined}
                      >
                        {option.label}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
                            (isMulti && Array.isArray(selected)
                              ? selected.includes(option.value)
                              : selected === option.value)
                              ? "opacity-100 text-primary"
                              : "opacity-0"
                          )}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}

              {isFetchingMore && (
                <div className="py-2 mb-2 flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              )}
            </CommandList>
          </Command>
        </div>,
        document.body
      )}
    </div>
  );
}

export default Selection;