import { DLIST_STATIC_SOURCES } from "@/config/constants/dlistStaticSources";

const moduleOptions = [];
DLIST_STATIC_SOURCES.forEach((s) => {
  if (!moduleOptions.some((o) => o.value === s.moduleKey)) {
    moduleOptions.push({ label: s.moduleLabel, value: s.moduleKey });
  }
});

const find = (moduleKey, sourceKey) =>
  DLIST_STATIC_SOURCES.find((s) => s.moduleKey === moduleKey && s.sourceKey === sourceKey);

const STATIC_SOURCES_API = {
  sources: DLIST_STATIC_SOURCES,
  isLoading: false,
  moduleOptions,
  sourceOptionsFor: (moduleKey) =>
    DLIST_STATIC_SOURCES.filter((s) => s.moduleKey === moduleKey).map((s) => ({ label: s.label, value: s.sourceKey })),
  columnOptionsFor: (moduleKey, sourceKey) =>
    (find(moduleKey, sourceKey)?.columns ?? []).map((c) => ({ label: c.label, value: c.key })),
  find,
};

export const useDlistStaticSources = () => STATIC_SOURCES_API;

export default useDlistStaticSources;