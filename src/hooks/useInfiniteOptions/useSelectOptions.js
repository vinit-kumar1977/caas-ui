import { useMemo } from 'react';
import { useInfiniteOptions } from './useInfiniteOptions';
import { useInfiniteOptionsModule } from './useInfiniteOptionsModule';

const NO_OPTIONS = [];

const mergeOptions = (...lists) => {
  const map = new Map();
  lists.flat().forEach((option) => {
    if (option?.value && !map.has(option.value)) map.set(option.value, option);
  });
  return Array.from(map.values());
};

export const useSelectOptions = (
  endpoint,
  params = { limit: 10 },
  { dataKey = 'data', enabled = true, labelKey = 'name', valueKey = 'id', formatLabel, selected = NO_OPTIONS, queryKey, module = false, ...queryOptions } = {},
) => {
  const useOptionsSource = module ? useInfiniteOptionsModule : useInfiniteOptions;
  const {
    options: fetchedOptions,
    loadMore,
    hasMore,
    isFetchingMore,
    searchTerm,
    setSearchTerm,
    isLoading,
  } = useOptionsSource(endpoint, params, { enabled, dataKey, labelKey, valueKey, ...queryOptions, ...(module ? {} : { queryKey }) });

  const filteredSelected = useMemo(() => {
    if (!searchTerm?.trim()) return selected;
    const term = searchTerm.trim().toLowerCase();
    return selected.filter((item) =>
      String(item?.label ?? '').toLowerCase().includes(term)
    );
  }, [selected, searchTerm]);

  const options = useMemo(
    () =>
      mergeOptions(
        filteredSelected,
        formatLabel
          ? fetchedOptions.map((option) => ({ ...option, label: formatLabel(option.originalData) }))
          : fetchedOptions,
      ),
    [filteredSelected, fetchedOptions, formatLabel],
  );

  const fieldProps = useMemo(
    () => ({
      options,
      isLoading,
      onLoadMore: loadMore,
      hasMore,
      isFetchingMore,
      onSearch: setSearchTerm,
    }),
    [options, isLoading, loadMore, hasMore, isFetchingMore, setSearchTerm],
  );

  const scrollProps = useMemo(
    () => ({ onLoadMore: loadMore, hasMore, isFetchingMore, onSearch: setSearchTerm }),
    [loadMore, hasMore, isFetchingMore, setSearchTerm],
  );

  return { options, fieldProps, scrollProps };
};

export const withFieldOptions = (fields, propsByName) =>
  fields.map((field) => (propsByName[field.name] ? { ...field, ...propsByName[field.name] } : field));