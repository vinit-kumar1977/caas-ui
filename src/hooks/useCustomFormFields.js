import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '@/services/api';
import { fetchCustomFieldsCached, customFieldsRequestCache } from './useTableColumns';

const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};

/**
 * Hook to fetch and format custom form fields for a given entity form key.
 * 
 * @param {string} formKey - The form key
 * @param {{ enabled?: boolean }} [options]
 */
export function useCustomFormFields(formKey, { enabled = true } = {}) {
  const [fieldDefs, setFieldDefs] = useState(EMPTY_ARRAY);

  useEffect(() => {
    if (!enabled || !formKey) {
      return;
    }
    let cancelled = false;
    const fetchFields = () => {
      fetchCustomFieldsCached(formKey)
        .then((raw) => {
          if (cancelled) return;
          const active = raw
            .filter((f) => !f.isDeleted && f.isActive !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          setFieldDefs(active);
        })
        .catch(() => {
          if (!cancelled) setFieldDefs(EMPTY_ARRAY);
        });
    };

    fetchFields();

    const handleCustomFieldsUpdated = (e) => {
      if (e.detail?.form === formKey) {
        customFieldsRequestCache.delete(formKey);
        if (Array.isArray(e.detail?.fields)) {
          const active = e.detail.fields
            .filter((f) => !f.isDeleted && f.isActive !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          setFieldDefs(active);
        } else {
          fetchFields();
        }
      }
    };
    window.addEventListener('custom-fields-updated', handleCustomFieldsUpdated);
    const handleStatusChanged = (e) => {
      if (e.detail?.form === formKey) {
        if (e.detail?.fieldKey) {
          setFieldDefs((prev) =>
            prev.map((f) =>
              f.key === e.detail.fieldKey ? { ...f, isActive: e.detail.isActive } : f
            )
          );
        } else {
          fetchFields();
        }
      }
    };
    window.addEventListener('custom-field-status-changed', handleStatusChanged);

    return () => {
      cancelled = true;
      window.removeEventListener('custom-fields-updated', handleCustomFieldsUpdated);
      window.removeEventListener('custom-field-status-changed', handleStatusChanged);
    };
  }, [formKey, enabled]);

  const toFormFields = useCallback(() => {
    if (!fieldDefs || fieldDefs.length === 0) return EMPTY_ARRAY;
    const activeFields = fieldDefs.filter((f) => f.isActive !== false);
    return activeFields.map((field) => {
      const isMulti = Boolean(field.is_multiselect);
      let fieldType = field.type || 'text';
      if (fieldType === 'select' && isMulti) {
        fieldType = 'multi-select';
      }

      const options = Array.isArray(field.options)
        ? field.options.map((opt) =>
            typeof opt === 'string' ? { label: opt, value: opt } : opt
          )
        : [];

      return {
        name: field.key,
        label: field.label,
        type: fieldType,
        isMulti,
        placeholder:
          field.placeholder ||
          (isMulti ? 'Select options' : fieldType === 'select' ? 'Select option' : `Enter ${field.label}`),
        required: Boolean(field.required),
        options,
        colSpan: field.colSpan || 'col-span-12 md:col-span-6 lg:col-span-4',
      };
    });
  }, [fieldDefs]);

    const toDefaultValues = useCallback(
    (record) => {
      const defaults = {};
      const source = record?.customFields ?? record?.customFieldValues ?? {};
      for (const field of fieldDefs || []) {
        defaults[field.key] = source[field.key] ?? '';
      }
      Object.keys(source).forEach((k) => {
        if (defaults[k] === undefined) {
          defaults[k] = source[k] ?? '';
        }
      });
      return defaults;
    },
    [fieldDefs]
  );

    const buildCustomFieldsPayload = useCallback(
    (formData, record) => {
      const payload = {};
      if (!formData || typeof formData !== 'object') return payload;

      // Process known fieldDefs directly using field.key without cf_ prefix
      for (const field of fieldDefs || []) {
        const val = formData[field.key];
        const isEmpty =
          val === '' ||
          val === null ||
          val === undefined ||
          (Array.isArray(val) && val.length === 0);

        if (!isEmpty) {
          payload[field.key] = val;
        } else if (
          (record?.customFields && record.customFields[field.key] !== undefined) ||
          (record?.customFieldValues && record.customFieldValues[field.key] !== undefined)
        ) {
          payload[field.key] = null;
        }
      }

      return payload;
    },
    [fieldDefs]
  );

  return {
    fieldDefs,
    toFormFields,
    toDefaultValues,
    buildCustomFieldsPayload,
  };
}

export default useCustomFormFields;
