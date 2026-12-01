import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteFetch } from '@/hooks/api';
import { useDebounce } from './useDebounce';

export const INFINITE_SCROLL_CLASS =
  'max-h-48 overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full';

const getList = (page, listKey) => {
  const payload = page?.data;
  if (listKey && Array.isArray(payload?.[listKey])) return payload[listKey];
  return Array.isArray(payload) ? payload : [];
};

export const useInfiniteList = ({
  endpoint,
  listKey,
  params = {},
  scope = '',
  enabled = true,
  isOpen = true,
  searchTerm = '',
  searchKey = 'search',
  debounceDelay = 400,
}) => {
  const debouncedSearch = useDebounce(searchTerm.trim(), debounceDelay);

  const paramsKey = JSON.stringify(params);
  const finalParams = useMemo(
    () => (debouncedSearch ? { ...params, [searchKey]: debouncedSearch } : params),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramsKey, debouncedSearch, searchKey],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteFetch({
    module: endpoint,
    params: finalParams,
    options: { enabled, queryKey: [endpoint, 'infinite', finalParams, scope] },
  });

  const items = useMemo(
    () => (data?.pages || []).flatMap((page) => getList(page, listKey)),
    [data, listKey],
  );

  // Remember the unfiltered list, so the active item can still be resolved while the user is searching
  const baseRef = useRef({ scope, items: [], fullyLoaded: false });
  if (baseRef.current.scope !== scope) baseRef.current = { scope, items: [], fullyLoaded: false };
  if (!debouncedSearch && data) {
    baseRef.current.items = items;
    baseRef.current.fullyLoaded = !hasNextPage;
  }

  const loadMore = () => {
    // fetchNextPage cancels an in-flight request, so only call it when nothing is loading
    if (!hasNextPage || isFetchingNextPage || isLoading) return;
    fetchNextPage();
  };

  const listRef = useRef(null);

  // Keep loading pages until the list is tall enough to scroll (or nothing more is left)
  useEffect(() => {
    const el = listRef.current;
    if (!isOpen || !el || !hasNextPage || isFetchingNextPage || isLoading) return;
    if (el.scrollHeight <= el.clientHeight + 24) fetchNextPage();
  }, [isOpen, items.length, hasNextPage, isFetchingNextPage, isLoading, fetchNextPage]);

  const onScroll = (e) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) loadMore();
  };

  return {
    items,
    baseItems: baseRef.current.items,
    isBaseFullyLoaded: baseRef.current.fullyLoaded,
    isLoading,
    isTyping: searchTerm.trim() !== debouncedSearch,
    isFetchingMore: isFetchingNextPage,
    hasMore: !!hasNextPage,
    loadMore,
    onScroll,
    listRef,
  };
};
