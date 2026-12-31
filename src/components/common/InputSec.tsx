import { useEffect, useMemo, useRef, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { useFormContext, useWatch } from "react-hook-form";
import { Check, LoaderCircle } from "lucide-react";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { resolveIcon } from "@/lib/resolveIcon";

const getNestedValue = (object, path) => {
  if (!path) return undefined;
  return String(path)
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean)
    .reduce((value, key) => value?.[key], object);
};

const matchesSuggestion = (item, value, match, titlePath) => {
  if (!value) return false;

  const path = match?.field || titlePath || "label";
  const itemValue = String(getNestedValue(item, path) ?? "");
  const searchValue = String(value);

  const actual = itemValue.toLowerCase();
  const search = searchValue.toLowerCase();

  switch (match?.operator || "contains") {
    case "equals":
      return actual === search;
    case "startsWith":
      return actual.startsWith(search);
    case "contains":
      return actual.includes(search);
    default:
      return false;
  }
};

const InputSec = ({
  name,
  label,
  required = false,
  type = "text",
  readOnly = false,
  placeholder,
  disabled = false,
  allowDecimal = false,
  helpText,
  uppercase = false,
  trim = false,
  icon,
  digitsOnly = false,
  maxLength,
  searchable = false,
  suggestions = [],
  suggestionConfig = {},
}) => {
  const { control, setValue, clearErrors } = useFormContext();
  const inputValue = useWatch({control,name});
  const [showPassword, setShowPassword] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [apiSuggestions, setApiSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);

  const wrapperRef = useRef(null);
  const Icon = resolveIcon(icon);

  const isPassword = type === "password";
  const finalType = isPassword ? showPassword ? "text" : "password" : type;
  const isFieldLocked = disabled || readOnly;

  const {
    source = "static",
    endpoint,
    method = "GET",
    responsePath,
    minChars = 1,
    debounce = 350,
    queryParam,
    headers,
    match,
    display = {},
    mapping = {},
    selectValue,
  } = suggestionConfig;

  const isApiSource = source === "api";
  const availableSuggestions = isApiSource ? apiSuggestions : Array.isArray(suggestions) ? suggestions : [];
  useEffect(() => {
    if (!searchable || !isApiSource || !endpoint) {
      setApiSuggestions([]);
      setLoadingSuggestions(false);
      return;
    }
    const value = String(inputValue ?? "").trim();
    setApiSuggestions([]);
    setSelectedSuggestion(null);
    if (value.length < minChars) {
      setLoadingSuggestions(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoadingSuggestions(true);
        let url = endpoint.includes("{value}") ? endpoint.replace("{value}", encodeURIComponent(value)) : endpoint;
        if (!endpoint.includes("{value}") && queryParam) {
          const separator = url.includes("?") ? "&" : "?";
          url += `${separator}${encodeURIComponent(queryParam)}=${encodeURIComponent(value)}`;
        }

        const response = await fetch(url, {
          method,
          headers,
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Suggestion request failed: ${response.status}`);
        }

        const result = await response.json();
        if (controller.signal.aborted) return;
        const responseData = responsePath ? getNestedValue(result, responsePath): result;

        setApiSuggestions(Array.isArray(responseData) ? responseData : []);
      } catch (error) {
        if (error.name !== "AbortError" && !controller.signal.aborted) {
          setApiSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoadingSuggestions(false);
      }
    }, debounce);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    searchable,
    isApiSource,
    endpoint,
    method,
    responsePath,
    inputValue,
    minChars,
    debounce,
    queryParam,
    headers,
  ]);

  const filteredSuggestions = useMemo(() => {
    if (!searchable || !inputValue) return [];
    const value = String(inputValue).trim();
    return availableSuggestions.filter((item) =>
      matchesSuggestion(
        item,
        value,
        match,
        display.title
      )
    );
  }, [
    availableSuggestions,
    inputValue,
    searchable,
    match,
    display.title,
  ]);

  const handleSelectSuggestion = (item, field) => {
    Object.entries(mapping).forEach(([formField, responsePath]) => {
      const value = getNestedValue(item, responsePath);
      setValue(formField, value ?? "", {
        shouldDirty: true,
        shouldValidate: true,
      });
      clearErrors(formField);
    });

    if (selectValue) {
      const selectedValue = getNestedValue(item, selectValue);
      if (selectedValue !== undefined) field.onChange(selectedValue);
    }
    setSelectedSuggestion(item);
    setShowSuggestions(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const getDisplayValues = (item, paths = []) => {
    return paths
      .map((path) => getNestedValue(item, path))
      .filter((value) => value !== null && value !== undefined && value !== "")
      .map(String);
  };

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
              {label}
              {required && (
                <span className="text-destructive">*</span>
              )}
            </label>
          )}

          <FormControl>
            <div
              ref={wrapperRef}
              className="relative group w-full"
            >
              {Icon && (
                <Icon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-20" />
              )}

              <Input
                id={name}
                type={finalType}
                placeholder={placeholder}
                autoComplete="off"
                {...field}
                value={field.value ?? ""}
                disabled={disabled}
                readOnly={readOnly}
                maxLength={maxLength}
                min={type === "number" && !allowDecimal ? "0" : undefined}
                inputMode={
                  digitsOnly
                    ? "numeric"
                    : type === "number"
                      ? allowDecimal
                        ? "decimal"
                        : "numeric"
                      : undefined
                }
                pattern={
                  type === "number"
                    ? allowDecimal
                      ? "[0-9.]*"
                      : "[0-9]*"
                    : undefined
                }
                step={allowDecimal ? "any" : undefined}
                onFocus={() => {
                  if (searchable && !isFieldLocked) {
                    setShowSuggestions(true);
                  }
                }}
                onChange={(e) => {
                  if (isFieldLocked) return;
                  let value = e.target.value;

                  if (digitsOnly) {
                    value = value.replace(/\D/g, "");
                  }

                  if (type === "number" && !digitsOnly) {
                    const regex = allowDecimal
                      ? /^\d*\.?\d*$/
                      : /^\d*$/;

                    if (!regex.test(value)) return;
                  }

                  if (uppercase) {
                    value = value.toUpperCase();
                  }

                  if (maxLength) {
                    value = value.slice(0, maxLength);
                  }

                  field.onChange(value);

                  if (searchable && !isFieldLocked) {
                    setShowSuggestions(true);
                    setSelectedSuggestion(null);
                  }
                }}
                onBlur={(e) => {
                  field.onBlur();

                  if (trim && !isFieldLocked) {
                    const value = e.target.value.trim();

                    if (value !== e.target.value) {
                      field.onChange(value);
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    digitsOnly &&
                    e.key.length === 1 &&
                    !e.ctrlKey &&
                    !e.metaKey &&
                    !/\d/.test(e.key)
                  ) {
                    e.preventDefault();
                  }

                  if (type === "number") {
                    const blockedKeys = allowDecimal
                      ? ["e", "E", "+", "-"]
                      : ["e", "E", "+", "-", "."];

                    if (blockedKeys.includes(e.key)) {
                      e.preventDefault();
                    }
                  }
                }}
                onPaste={(e) => {
                  if (isFieldLocked) {
                    e.preventDefault();
                    return;
                  }
                  if (digitsOnly) {
                    e.preventDefault();

                    const pasted = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "");

                    const input = e.currentTarget;
                    const start = input.selectionStart ?? input.value.length;
                    const end = input.selectionEnd ?? input.value.length;

                    let next =
                      input.value.slice(0, start) +
                      pasted +
                      input.value.slice(end);

                    if (maxLength) {
                      next = next.slice(0, maxLength);
                    }

                    field.onChange(next);
                    setShowSuggestions(true);
                    return;
                  }

                  if (type === "number") {
                    const pasted = e.clipboardData.getData("text");
                    const regex = allowDecimal
                      ? /^\d*\.?\d*$/
                      : /^\d+$/;

                    if (!regex.test(pasted)) {
                      e.preventDefault();
                    }
                  }
                }}
                className={`pr-10 h-7 min-h-7 py-0 px-1 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-[9px] placeholder:text-muted-foreground bg-background text-foreground border-input focus-visible:ring-ring
                  ${disabled ? "!cursor-not-allowed !bg-pink-100 !text-gray-800 !opacity-100" : ""}
                  ${readOnly ? "cursor-text !bg-muted/50 !text-foreground" : ""}
                  ${Icon ? "pl-8" : ""}`}
              />

              {/* Generic suggestion dropdown */}
              {searchable && showSuggestions && !isFieldLocked && inputValue && (
                <div className="absolute left-0 right-0 top-full z-[100] mt-0.5 max-h-[240px] overflow-y-auto rounded border border-border bg-popover shadow-lg">
                  {loadingSuggestions && (
                    <div className="flex min-h-[120px] items-center justify-center gap-2 text-xs text-muted-foreground">
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      <span>Searching...</span>
                    </div>
                  )}

                  {!loadingSuggestions && filteredSuggestions.length === 0 && (
                    <div className="flex min-h-[120px] items-center justify-center px-3 py-3 text-xs text-muted-foreground">
                      No data found.
                    </div>
                  )}

                    {!loadingSuggestions &&
                      filteredSuggestions.map((item, index) => {
                        const title = getNestedValue(
                          item,
                          display.title || "label"
                        );

                        const subtitle = getDisplayValues(
                          item,
                          display.subtitle || []
                        );

                        const description = getDisplayValues(
                          item,
                          display.description || []
                        );
                        const isSelected = selectedSuggestion === item;
                          const TitleIcon = display?.titleIcon;
                        return (
                          <button
                            key={index}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() =>
                              handleSelectSuggestion(item, field)
                            }
                            className="flex w-full items-start gap-1 border-b border-border px-1 py-1 text-left last:border-0 hover:bg-accent"
                          >
                            <div className="min-w-0 flex-1">
                              {title !== undefined && (
                                <div className="flex items-center gap-0.5 text-[10px] font-semibold text-foreground">
                                  {TitleIcon && (
                                    <TitleIcon size={10} className="shrink-0 text-muted-foreground" />
                                  )}
                                  <span>{String(title)}</span>
                                </div>
                              )}

                              {subtitle.length > 0 && (
                                <div className="text-[10px] text-muted-foreground">
                                  {subtitle.join(", ")}
                                </div>
                              )}

                              {description.length > 0 && (
                                <div className="text-[9px] text-muted-foreground">
                                  {description.join(" · ")}
                                </div>
                              )}
                            </div>

                            {isSelected && (
                              <Check className="h-3 w-3 text-primary" />
                            )}
                          </button>
                        );
                      })}
                  </div>
                )}

              {disabled && (
                <div className="absolute inset-0 z-10 cursor-not-allowed" />
              )}

              {disabled && (
                <span className="pointer-events-none absolute top-full mt-0 right-0 z-50 w-max rounded bg-gray-800 px-2 py-1 text-[9px] text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
                  YOU CAN'T EDIT THIS FIELD
                </span>
              )}

              {isPassword && (
                <div
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground transition-colors z-20"
                  onClick={() =>
                    !isFieldLocked &&
                    setShowPassword((prev) => !prev)
                  }
                >
                  {showPassword ? (
                    <IoEyeOutline size={18} />
                  ) : (
                    <IoEyeOffOutline size={18} />
                  )}
                </div>
              )}
            </div>
          </FormControl>

          {helpText && (
            <FormDescription className="text-[10px] text-muted-foreground mt-0.5">
              {helpText}
            </FormDescription>
          )}

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default InputSec;
