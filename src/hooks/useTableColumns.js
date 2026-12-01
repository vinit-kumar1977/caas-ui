import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import api from '@/services/api';
import moduleApi from '@/services/moduleApi';
import { usePatch } from '@/hooks/api/usePatch';
import { FileText, ExternalLink, Loader2 } from 'lucide-react';

const EMPTY_ARRAY = [];

// In-flight deduplication cache to prevent duplicate network calls across hooks and double-mounts
export const customFieldsRequestCache = new Map();
const userPrefsRequestCache = new Map();

export function fetchCustomFieldsCached(formKey) {
  if (!formKey) return Promise.resolve([]);
  if (customFieldsRequestCache.has(formKey)) {
    return customFieldsRequestCache.get(formKey);
  }
  const p = api
    .get('/custom-fields', { params: { form: formKey } })
    .then((res) => {
      setTimeout(() => customFieldsRequestCache.delete(formKey), 3000);
      return res?.data?.data?.fields ?? [];
    })
    .catch((err) => {
      customFieldsRequestCache.delete(formKey);
      throw err;
    });
  customFieldsRequestCache.set(formKey, p);
  return p;
}

function fetchUserPrefsCached(tableKey) {
  if (!tableKey) return Promise.resolve(null);
  if (userPrefsRequestCache.has(tableKey)) {
    return userPrefsRequestCache.get(tableKey);
  }
  const p = api
    .get('/user-preferences/columns', { params: { tableKey } })
    .then((res) => {
      setTimeout(() => userPrefsRequestCache.delete(tableKey), 3000);
      return res?.data?.data ?? null;
    })
    .catch((err) => {
      userPrefsRequestCache.delete(tableKey);
      throw err;
    });
  userPrefsRequestCache.set(tableKey, p);
  return p;
}


function buildCacheKey(tableKey) {
  const tenantId = localStorage.getItem('activeTenantId') || 'unknown';
  const productId = localStorage.getItem('productId') || 'unknown';
  const userId = localStorage.getItem('activeUserId') || 'unknown';
  return `erp_col_pref_${tenantId}_${productId}_${userId}_${tableKey}`;
}

function useDebouncedCallback(fn, delay) {
  const timerRef = useRef(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const debounced = useCallback(
    (...args) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => fnRef.current(...args), delay);
    },
    [delay]
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return debounced;
}

function extractCustomFieldValue(row, key) {
  if (!row) return null;
  const sources = [row.customFields, row.customFieldValues, row.custom_field_values];
  for (let src of sources) {
    if (!src) continue;
    if (typeof src === 'string') {
      try { src = JSON.parse(src); } catch { continue; }
    }
    if (src && typeof src === 'object' && src[key] !== undefined && src[key] !== null) {
      return src[key];
    }
  }
  return row[key] ?? null;
}

const toApiPath = (url) => String(url).replace(/^\/api\/v1/, '');

function CustomFileItem({ file }) {
  const [isLoading, setIsLoading] = React.useState(false);

  const rawUrl = typeof file === 'string' ? file : file?.url || '';
  const fileName =
    typeof file === 'string'
      ? (file.split('/').pop() || 'Attachment')
      : file?.name || file?.originalName || file?.filename || (rawUrl ? rawUrl.split('/').pop() : 'Attachment');

  const handleClick = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!rawUrl) return;

    if (rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) {
      window.open(rawUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setIsLoading(true);
    try {
      const res = await moduleApi.get(toApiPath(rawUrl), {
        responseType: 'blob',
        timeout: 30000,
      });
      const blob = new Blob([res.data], {
        type:
          (typeof file === 'object' ? file?.mimeType || file?.type : null) ||
          res.data?.type ||
          'application/octet-stream',
      });
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch {
      window.open(rawUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setIsLoading(false);
    }
  };

  return React.createElement(
    'button',
    {
      type: 'button',
      onClick: handleClick,
      disabled: isLoading,
      title: `Open ${fileName}`,
      className:
        'inline-flex items-center gap-1.5 max-w-[170px] rounded-md border border-primary/20 bg-primary/5 hover:bg-primary/10 active:bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary hover:text-primary transition-colors cursor-pointer group shadow-2xs',
    },
    isLoading
      ? React.createElement(Loader2, { className: 'h-3.5 w-3.5 shrink-0 animate-spin text-primary' })
      : React.createElement(FileText, { className: 'h-3.5 w-3.5 shrink-0 text-primary' }),
    React.createElement('span', { className: 'truncate' }, fileName),
    React.createElement(ExternalLink, {
      className: 'h-3 w-3 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity',
    })
  );
}

function CustomFileCell({ value }) {
  let files = value;
  if (typeof files === 'string') {
    const trimmed = files.trim();
    if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
      try {
        files = JSON.parse(trimmed);
      } catch {}
    }
  }

  const list = Array.isArray(files) ? files : files ? [files] : [];
  if (list.length === 0) {
    return React.createElement('span', { className: 'text-muted-foreground' }, '-');
  }

  return React.createElement(
    'div',
    {
      className: 'flex flex-wrap items-center gap-1.5',
      onClick: (e) => e.stopPropagation(),
    },
    list.map((fileItem, idx) =>
      React.createElement(CustomFileItem, {
        key: typeof fileItem === 'object' && fileItem?.url ? fileItem.url : idx,
        file: fileItem,
      })
    )
  );
}

function isAttachmentField(field, value) {
  if (field?.type === 'file') return true;
  if (field?.key && (field.key.startsWith('custom_attachment') || field.key.includes('attachment'))) return true;
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) {
      return (
        value.length > 0 &&
        value.some((v) => v && typeof v === 'object' && Boolean(v.url || v.mimeType || v.originalName))
      );
    }
    return Boolean(value.url || value.mimeType || value.originalName);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('{') && trimmed.includes('"url"')) return true;
    if (trimmed.startsWith('[') && trimmed.includes('"url"')) return true;
  }
  return false;
}

function buildCustomColumn(field) {
  return {
    id: field.key,
    header: field.label,
    accessorFn: (row) => extractCustomFieldValue(row, field.key),
    meta: { isCustomField: true, fieldKey: field.key },
    enableSorting: false,
    cell: ({ getValue }) => {
      const value = getValue();
      if (value === null || value === undefined || value === '') {
        return React.createElement('span', { className: 'text-muted-foreground' }, '-');
      }
      if (isAttachmentField(field, value)) {
        return React.createElement(CustomFileCell, { value });
      }
      if (Array.isArray(value)) {
        if (value.length === 0) return React.createElement('span', { className: 'text-muted-foreground' }, '-');
        return React.createElement(
          'div',
          { className: 'flex flex-wrap gap-1' },
          value.map((v, i) => {
            const label =
              typeof v === 'object' && v !== null
                ? (v.label || v.name || v.title || JSON.stringify(v))
                : String(v);
            return React.createElement(
              'span',
              {
                key: i,
                className:
                  'inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary',
              },
              label
            );
          })
        );
      }
      if (field.type === 'select') {
        return React.createElement(
          'span',
          {
            className:
              'inline-flex items-center rounded-full border border-secondary/20 bg-secondary/10 px-2 py-0.5 text-[10px] font-medium text-secondary-foreground',
          },
          String(value)
        );
      }
      if (typeof value === 'object' && value !== null) {
        const label = value.label || value.name || value.title || JSON.stringify(value);
        return React.createElement('span', { className: 'text-foreground' }, label);
      }
      return React.createElement('span', { className: 'text-foreground' }, String(value));
    },
  };
}

export function useTableColumns({
  tableKey,
  formKey = tableKey,
  staticColumns = EMPTY_ARRAY,
  lockedColumns = EMPTY_ARRAY,
  defaultHidden = EMPTY_ARRAY,
}) {
  const [customFields, setCustomFields] = useState(EMPTY_ARRAY);
  const [columnVisibility, setColumnVisibility] = useState(null);
  const [columnOrder, setColumnOrder] = useState(EMPTY_ARRAY);
  const [isLoading, setIsLoading] = useState(true);
  // Active / Deactive status for custom fields (driven directly by backend isActive)
  const [fieldActiveStatus, setFieldActiveStatus] = useState({});

  const { mutate: patchCustomFieldStatus } = usePatch({
    queryKey: ['custom-fields', formKey],
    moduleName: 'Custom Field',
  });
  const columnOrderRef = useRef(columnOrder);
  columnOrderRef.current = columnOrder;
  const tableKeyRef = useRef(tableKey);
  tableKeyRef.current = tableKey;

  const lockedSet = useMemo(
    () => new Set(lockedColumns),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lockedColumns.join('|')]
  );

  const defaultHiddenSet = useMemo(
    () => new Set(defaultHidden),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [defaultHidden.join('|')]
  );

  const customColumns = useMemo(() => customFields.map(buildCustomColumn), [customFields]);
  const allMergedColumns = useMemo(() => [...staticColumns, ...customColumns], [staticColumns, customColumns]);

  const columnIdsString = useMemo(
    () => allMergedColumns.map((c) => c.id ?? c.accessorKey ?? '').join('|'),
    [allMergedColumns]
  );

  const defaultVisibilityMap = useMemo(() => {
    const map = {};
    columnIdsString.split('|').forEach((id) => {
      if (!id) return;
      map[id] = !defaultHiddenSet.has(id);
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columnIdsString, defaultHiddenSet]);

  const persistToBackend = useDebouncedCallback((tKey, visMap, orderArr) => {
    api
      .put('/user-preferences/columns', {
        tableKey: tKey,
        columnVisibility: visMap,
        columnOrder: Array.isArray(orderArr) && orderArr.length > 0 ? orderArr : undefined,
      })
      .catch(() => {});
  }, 500);

  // Load custom fields & listen for instant additions
  useEffect(() => {
    if (!formKey) return;
    let cancelled = false;

    const fetchCustomFields = () => {
      fetchCustomFieldsCached(formKey)
        .then((raw) => {
          if (cancelled) return;
          const active = raw
            .filter((f) => !f.isDeleted)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          setCustomFields(active);
          const initialStatusMap = {};
          active.forEach((f) => {
            const isAct = f.isActive !== false;
            initialStatusMap[f.key] = isAct;
          });
          setFieldActiveStatus(initialStatusMap);
        })
        .catch(() => { if (!cancelled) setCustomFields(EMPTY_ARRAY); });
    };

    fetchCustomFields();

    const handleCustomFieldsUpdated = (e) => {
      if (e.detail?.form === formKey) {
        customFieldsRequestCache.delete(formKey);
        if (Array.isArray(e.detail?.fields)) {
          const active = e.detail.fields
            .filter((f) => !f.isDeleted && f.isActive !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          setCustomFields(active);
        } else {
          fetchCustomFields();
        }

        if (e.detail?.field?.key) {
          const colId = e.detail.field.key;
          setColumnVisibility((prev) => {
            const current = prev ?? defaultVisibilityMap;
            const next = { ...current, [colId]: true };
            try { localStorage.setItem(buildCacheKey(tableKey), JSON.stringify(next)); } catch {}
            persistToBackend(tableKeyRef.current, next, columnOrderRef.current);
            return next;
          });
        }
      }
    };

    window.addEventListener('custom-fields-updated', handleCustomFieldsUpdated);

    return () => {
      cancelled = true;
      window.removeEventListener('custom-fields-updated', handleCustomFieldsUpdated);
    };
  }, [formKey]);

  // Load cached visibility & order from localStorage, then merge from backend
  useEffect(() => {
    if (!tableKey || columnIdsString === '') return;
    let cancelled = false;
    const cacheKey = buildCacheKey(tableKey);
    const orderCacheKey = `${cacheKey}_order`;

    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (!cancelled) {
          setColumnVisibility({
            ...defaultVisibilityMap,
            ...parsed,
            ...Object.fromEntries([...lockedSet].map((id) => [id, true])),
          });
        }
      } else {
        if (!cancelled) {
          setColumnVisibility({
            ...defaultVisibilityMap,
            ...Object.fromEntries([...lockedSet].map((id) => [id, true])),
          });
        }
      }
    } catch {
      if (!cancelled) setColumnVisibility({ ...defaultVisibilityMap });
    }

    try {
      const cachedOrder = localStorage.getItem(orderCacheKey);
      if (cachedOrder) {
        const parsedOrder = JSON.parse(cachedOrder);
        if (Array.isArray(parsedOrder) && !cancelled) {
          setColumnOrder(parsedOrder);
        }
      }
    } catch {}

    fetchUserPrefsCached(tableKey)
      .then((data) => {
        if (cancelled) return;
        const backendPref = data?.columnVisibility;
        const backendOrder = data?.columnOrder;
        if (backendPref && typeof backendPref === 'object') {
          const merged = {
            ...defaultVisibilityMap,
            ...backendPref,
            ...Object.fromEntries([...lockedSet].map((id) => [id, true])),
          };
          setColumnVisibility(merged);
          try { localStorage.setItem(cacheKey, JSON.stringify(merged)); } catch {}
        }
        if (Array.isArray(backendOrder) && backendOrder.length > 0) {
          setColumnOrder(backendOrder);
          try { localStorage.setItem(orderCacheKey, JSON.stringify(backendOrder)); } catch {}
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableKey]);

  const orderedAllMergedColumns = useMemo(() => {
    const lockedCols = [];
    const nonLockedCols = [];
    const nonLockedMap = new Map();

    allMergedColumns.forEach((col) => {
      const id = col.id ?? col.accessorKey ?? '';
      if (!id) return;
      if (lockedSet.has(id)) {
        lockedCols.push(col);
      } else {
        nonLockedCols.push(col);
        nonLockedMap.set(id, col);
      }
    });

    const orderedNonLocked = [];
    const seen = new Set();

    columnOrder.forEach((id) => {
      if (nonLockedMap.has(id) && !seen.has(id)) {
        orderedNonLocked.push(nonLockedMap.get(id));
        seen.add(id);
      }
    });

    const remainingStatic = [];
    const remainingCustom = [];

    nonLockedCols.forEach((col) => {
      const id = col.id ?? col.accessorKey ?? '';
      if (!seen.has(id)) {
        if (col.meta?.isCustomField) {
          remainingCustom.push(col);
        } else {
          remainingStatic.push(col);
        }
      }
    });

    if (columnOrder.length === 0) {
      // Place new custom columns after first 2 primary columns (e.g. Code, Name) so they appear on screen!
      const primaryCount = Math.min(2, remainingStatic.length);
      const head = remainingStatic.slice(0, primaryCount);
      const tail = remainingStatic.slice(primaryCount);
      orderedNonLocked.push(...head, ...remainingCustom, ...tail);
    } else {
      orderedNonLocked.push(...remainingCustom, ...remainingStatic);
    }

    return [...lockedCols, ...orderedNonLocked];
  }, [allMergedColumns, lockedSet, columnOrder]);

  const visMap = columnVisibility ?? defaultVisibilityMap;

  const toggleColumn = useCallback(
    (columnId) => {
      if (lockedSet.has(columnId)) return;
      setColumnVisibility((prev) => {
        const current = prev ?? defaultVisibilityMap;
        const next = { ...current, [columnId]: !current[columnId] };
        try { localStorage.setItem(buildCacheKey(tableKey), JSON.stringify(next)); } catch {}
        persistToBackend(tableKeyRef.current, next, columnOrderRef.current);
        return next;
      });
    },
    [lockedSet, defaultVisibilityMap, tableKey, persistToBackend, columnOrder]
  );
  const toggleFieldStatus = useCallback(
    (key) => {
      setFieldActiveStatus((prev) => {
        const current =
          prev[key] !== undefined
            ? prev[key]
            : (() => {
                const f = customFields.find((item) => item.key === key);
                return f?.isActive !== false;
              })();
        const nextStatus = !current;
        const next = { ...prev, [key]: nextStatus };
        if (formKey) {
          patchCustomFieldStatus({
            endpoint: '/custom-fields/status',
            data: {
              form: formKey,
              key,
              isActive: nextStatus,
            },
          });

          window.dispatchEvent(
            new CustomEvent('custom-field-status-changed', {
              detail: { form: formKey, fieldKey: key, isActive: nextStatus, allStatus: next },
            })
          );
        }
        // Also update columnVisibility to immediately hide/show in table
        setColumnVisibility((prevVis) => {
          const currentVis = prevVis ?? defaultVisibilityMap;
          const nextVis = { ...currentVis, [key]: nextStatus };
          try {
            localStorage.setItem(buildCacheKey(tableKey), JSON.stringify(nextVis));
          } catch {}
          return nextVis;
        });

        return next;
      });
    },
    [formKey, customFields, defaultVisibilityMap, tableKey, patchCustomFieldStatus]
  );

  useEffect(() => {
    if (!formKey) return;
    const handleStatusChanged = (e) => {
      if (e.detail?.form === formKey && e.detail?.allStatus) {
        setFieldActiveStatus(e.detail.allStatus);
      }
    };
    window.addEventListener('custom-field-status-changed', handleStatusChanged);
    return () => {
      window.removeEventListener('custom-field-status-changed', handleStatusChanged);
    };
  }, [formKey]);

  const resetToDefault = useCallback(() => {
    const next = {
      ...defaultVisibilityMap,
      ...Object.fromEntries([...lockedSet].map((id) => [id, true])),
    };
    setColumnVisibility(next);
    setColumnOrder(EMPTY_ARRAY);
    try { localStorage.removeItem(buildCacheKey(tableKey)); } catch {}
    try { localStorage.removeItem(`${buildCacheKey(tableKey)}_order`); } catch {}
    persistToBackend(tableKey, next, []);
  }, [defaultVisibilityMap, lockedSet, tableKey, persistToBackend]);

  const selectAll = useCallback(() => {
    setColumnVisibility((prev) => {
      const current = prev ?? defaultVisibilityMap;
      const next = { ...current };
      allMergedColumns.forEach((col) => {
        const id = col.id ?? col.accessorKey;
        if (id) next[id] = true;
      });
      try { localStorage.setItem(buildCacheKey(tableKey), JSON.stringify(next)); } catch {}
      persistToBackend(tableKeyRef.current, next, columnOrderRef.current);
      return next;
    });
  }, [defaultVisibilityMap, allMergedColumns, tableKey, persistToBackend, columnOrder]);

  const deselectAll = useCallback(() => {
    setColumnVisibility((prev) => {
      const current = prev ?? defaultVisibilityMap;
      const next = { ...current };
      allMergedColumns.forEach((col) => {
        const id = col.id ?? col.accessorKey;
        if (!id) return;
        next[id] = lockedSet.has(id) ? true : false;
      });
      try { localStorage.setItem(buildCacheKey(tableKey), JSON.stringify(next)); } catch {}
      persistToBackend(tableKeyRef.current, next, columnOrderRef.current);
      return next;
    });
  }, [defaultVisibilityMap, allMergedColumns, lockedSet, tableKey, persistToBackend, columnOrder]);

  const moveColumn = useCallback(
    (draggedId, targetId) => {
      if (!draggedId || !targetId || draggedId === targetId) return;
      if (lockedSet.has(draggedId) || lockedSet.has(targetId)) return;

      const nonLockedIds = orderedAllMergedColumns
        .map((c) => c.id ?? c.accessorKey ?? '')
        .filter((id) => id && !lockedSet.has(id));

      const dragIdx = nonLockedIds.indexOf(draggedId);
      const targetIdx = nonLockedIds.indexOf(targetId);

      if (dragIdx === -1 || targetIdx === -1) return;

      const nextOrder = [...nonLockedIds];
      nextOrder.splice(dragIdx, 1);
      nextOrder.splice(targetIdx, 0, draggedId);

      setColumnOrder(nextOrder);
      try {
        localStorage.setItem(`${buildCacheKey(tableKey)}_order`, JSON.stringify(nextOrder));
      } catch {}
      persistToBackend(tableKey, visMap, nextOrder);
    },
    [lockedSet, orderedAllMergedColumns, tableKey, persistToBackend, visMap]
  );

  const columns = useMemo(() => {
    return orderedAllMergedColumns.filter((col) => {
      const id = col.id ?? col.accessorKey;
      if (!id) return true;
      const isCustomCol = Boolean(col.meta?.isCustomField);
      if (isCustomCol && fieldActiveStatus[id] === false) {
        return false; // completely hide deactivated custom columns from the table
      }
      return visMap[id] !== false;
    });
  }, [orderedAllMergedColumns, visMap, fieldActiveStatus]);

  const allColumns = useMemo(() => {
    return orderedAllMergedColumns.map((col) => {
      const id = col.id ?? col.accessorKey ?? '';
      const label = typeof col.header === 'string' ? col.header : id;
      const isCustom = Boolean(col.meta?.isCustomField);
      const isDeactivated = isCustom && fieldActiveStatus[id] === false;

      return {
        id,
        label,
        isCustom,
        isLocked: lockedSet.has(id),
        isDeactivated,
        isVisible: isDeactivated ? false : visMap[id] !== false,
      };
    });
  }, [orderedAllMergedColumns, visMap, lockedSet, fieldActiveStatus]);

  return {
    columns,
    allColumns,
    staticColumns,
    columnVisibility: visMap,
    columnOrder,
    toggleColumn,
    moveColumn,
    resetToDefault,
    selectAll,
    deselectAll,
    customFields,
    fieldActiveStatus,
    toggleFieldStatus,
    isLoading,
  };
}
export default useTableColumns;
