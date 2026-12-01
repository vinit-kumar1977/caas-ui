
export const DEFAULT_WIDTH_CLASS = "col-span-12 sm:col-span-6";
const WIDTH_CLASSES = [
  "col-span-12 sm:col-span-3", // 25%
  "col-span-12 sm:col-span-4", // 33%
  "col-span-12 sm:col-span-6", // 50%
  "col-span-12 sm:col-span-8", // 66%
  "col-span-12 sm:col-span-9", // 75%
  "col-span-12", // 100%
];

// Older / hand-written values that may exist in saved records
const WIDTH_ALIASES = {
  "25%": WIDTH_CLASSES[0],
  "33%": WIDTH_CLASSES[1],
  "50%": WIDTH_CLASSES[2],
  half: WIDTH_CLASSES[2],
  "66%": WIDTH_CLASSES[3],
  "75%": WIDTH_CLASSES[4],
  "100%": WIDTH_CLASSES[5],
  full: WIDTH_CLASSES[5],
};

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const asString = (value) => (typeof value === "string" ? value.trim() : "");
export const resolveColor = (value) => {
  const color = asString(value);
  return HEX_COLOR.test(color) ? color : undefined;
};
export const resolveWidthClass = (value) => {
  const raw = asString(value);
  if (!raw) return undefined;
  if (WIDTH_CLASSES.includes(raw)) return raw;
  return WIDTH_ALIASES[raw.toLowerCase()];
};

const toBool = (value, fallback = false) => (typeof value === "boolean" ? value : fallback);

const isInactive = (status) => typeof status === "string" && status.toLowerCase() === "inactive";

export const resolveFieldSettings = (field = {}) => {
  const config = field.config && typeof field.config === "object" ? field.config : {};
  const rules = field.visibilityRules && typeof field.visibilityRules === "object" ? field.visibilityRules : {};

  return {
    isHidden: toBool(field.isHidden) || isInactive(field.status),
    widthClass: resolveWidthClass(config.displayWidth),
    textColor: resolveColor(rules.textColor ?? config.textColor),
    backgroundColor: resolveColor(rules.backgroundColor ?? config.backgroundColor),
    helpText: asString(config.helpText),
    description: asString(field.description),
    fieldCombo: config.fieldCombo === undefined ? true : toBool(config.fieldCombo, true),
  };
};

/* ---------------------- section / tab settings (gear icon) ---------------------- */
export const resolveContainerSettings = (item = {}) => {
  const settings = item.settings && typeof item.settings === "object" ? item.settings : {};
  return {
    hideTitle: toBool(settings.hideTitle ?? item.hideTitle),
    subtitle: asString(settings.subtitle),
    isHidden: toBool(item.isHidden) || isInactive(item.status),
    isCollapsible: toBool(item.isCollapsible),
    description: asString(item.description),
  };
};

/* ------------------------------ section type ------------------------------ */
const SECTION_TYPE_RANK = { HEADER: 0, BODY: 1, FOOTER: 2 };
export const resolveSectionType = (type) => {
  const value = typeof type === "string" ? type.trim().toUpperCase() : "";
  return value in SECTION_TYPE_RANK ? value : "BODY";
};
export const sectionTypeRank = (type) => SECTION_TYPE_RANK[resolveSectionType(type)];

/* ------------------------------ form settings ------------------------------ */
export const resolveFormSettings = (form = {}) => {
  const settings = form?.settings && typeof form.settings === "object" ? form.settings : {};
  const formType = asString(form?.formType).toLowerCase();
  return {
    layout: settings.layout === "horizontal" ? "horizontal" : "vertical",
    formType: ["standard", "multi_step", "quick"].includes(formType) ? formType : "standard",
    isMultiStep: formType === "multi_step",
    description: asString(form?.description),
    isArchived: asString(form?.status).toLowerCase() === "archived",
    title: asString(form?.displayName) || asString(form?.name),
    subtitle: asString(settings.subtitle) || asString(form?.formSubtitle),
    submitButtonText: asString(settings.submitButtonText),
    addButtonLabel: asString(settings.addButtonLabel),
    showProgressBar: toBool(settings.showProgressBar),
  };
};
export const safePattern = (pattern) => {
  const source = asString(pattern);
  if (!source) return undefined;
  try {
    new RegExp(source);
    return source;
  } catch {
    return undefined;
  }
};

const isModuleInactive = (status) => status === false || isInactive(status);

export const resolveAvailability = (form = {}) => {
  const module = form?.module;
  const subModule = form?.subModule;
  if (module && isModuleInactive(module.status)) {
    return { available: false, reason: `The module "${module.name || "this module"}" is inactive, so this form cannot be used.` };
  }
  if (subModule && isInactive(subModule.status)) {
    return { available: false, reason: `The submodule "${subModule.name || "this submodule"}" is inactive, so this form cannot be used.` };
  }
  return { available: true, reason: "" };
};

export const resolveAccentColor = (form = {}) =>
  resolveColor(form?.subModule?.color) || resolveColor(form?.module?.colorHex);

const FORM_LAYOUT_TYPES = ["form", "card", "grid", "list", "detail", "tabs", "accordion"];

export const COLUMN_SPAN_CLASSES = {
  1: "col-span-12",
  2: "col-span-12 sm:col-span-6",
  3: "col-span-12 sm:col-span-4",
  4: "col-span-12 sm:col-span-6 lg:col-span-3",
};

export const FULL_WIDTH_FIELD_TYPES = [
  "textarea", "rich-text", "file", "image", "video", "address", "icon", "multi-tag", "profile", "dlist",
];

export const resolveLayoutSettings = (layout) => {
  if (!layout || isInactive(layout.status)) return null;
  const type = asString(layout.layoutType).toLowerCase();
  if (!FORM_LAYOUT_TYPES.includes(type)) return null;

  const settings = layout.settings && typeof layout.settings === "object" ? layout.settings : {};
  const configured = Number(settings.columns);
  const columns = COLUMN_SPAN_CLASSES[configured] ? configured : type === "list" ? 1 : undefined;

  return {
    id: layout.id,
    type,
    columns,
    readOnly: type === "detail" || toBool(settings.readOnly),
    isCard: type === "card",
    isAccordion: type === "accordion",
  };
};

export const pickLayout = (layouts, sectionId, tabId = null) => {
  const usable = (Array.isArray(layouts) ? layouts : []).filter((l) => resolveLayoutSettings(l));
  const choose = (list) => list.find((l) => l.isDefault) || list[0];

  const forTab = tabId ? choose(usable.filter((l) => l.tabId === tabId)) : undefined;
  const chosen = forTab || choose(usable.filter((l) => l.sectionId === sectionId && !l.tabId));
  return resolveLayoutSettings(chosen);
};
