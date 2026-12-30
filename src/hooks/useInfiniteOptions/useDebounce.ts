import { useState, useEffect } from "react";

export function useDebounce(value, delay = 500, minLength = 0) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (typeof value !== "string" || value.length === 0 || value.length >= minLength) {
        setDebouncedValue(value);
      } else {
        setDebouncedValue("");
      }
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay, minLength]);

  return debouncedValue;
}