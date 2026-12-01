import { useMemo } from "react";

export const useInjectOption = (options = [], selectedValue, selectedLabel) => {
  return useMemo(() => {
    if (!selectedValue || !selectedLabel) return options;

    if (Array.isArray(selectedValue) && Array.isArray(selectedLabel)) {
      const injectedOptions = [];

      selectedValue.forEach((val, index) => {
        const label = selectedLabel[index];
        const exists = options.some((opt) => opt.value === val || opt.id === val);
        
        if (!exists) {
          injectedOptions.push({
            value: val,
            label: label,
            id: val,
            name: label,
          });
        }
      });

      return [...injectedOptions, ...options];
    }

    const exists = options.some(
      (opt) => opt.value === selectedValue || opt.id === selectedValue
    );

    if (!exists) {
      return [
        {
          value: selectedValue,
          label: selectedLabel,
          id: selectedValue,
          name: selectedLabel,
        },
        ...options,
      ];
    }

    return options;
  }, [options, selectedValue, selectedLabel]);
};