import { useMemo } from 'react';
import { useFetchModule } from '@/hooks/api';

// A "form" from the module-builder service looks like:
//   { id, name, sections: [ { tabs: [ { fields: [ { id, key, displayName, fieldType } ] } ] } ] }
// This flattens that into [{ label, value }] options for a Field dropdown.
export const flattenFormFields = (formSchema) => {
  const options = [];
  (formSchema?.sections || []).forEach((section) => {
    (section.tabs || []).forEach((tab) => {
      (tab.fields || []).forEach((field) => {
        if (!field?.id) return;
        options.push({
          label: field.displayName || field.key || field.id,
          value: field.id,
        });
      });
    });
  });
  return options;
};

// Fetches the given form and returns its fields as ready-to-use dropdown
// options, plus a label lookup map (id -> label) for read-only displays.
export const useFormFieldOptions = (formId, { enabled = true } = {}) => {
  const { data: formResp, isLoading } = useFetchModule(
    'forms',
    formId,
    {},
    { enabled: !!formId && enabled }
  );

  const options = useMemo(() => flattenFormFields(formResp?.data), [formResp]);

  const labelMap = useMemo(() => {
    const map = {};
    options.forEach((opt) => { map[opt.value] = opt.label; });
    return map;
  }, [options]);

  return { options, labelMap, isLoading, form: formResp?.data || null };
};
