import { useId, useMemo, useRef, useState } from "react";
import { LayoutGrid, Layers, ChevronDown } from "lucide-react";
import DynamicForm from "@/components/common/DynamicForm";
import ButtonLoading from "@/components/common/ButtonLoading";
import { Button } from "@/components/ui/button";
import { parseStructuredForm } from "@/components/builder/schemaParser";
import { getFormStructureKey } from "@/lib/formStructureKey";
import { resolveIcon } from "@/lib/resolveIcon";
import { cn } from "@/lib/utils";
import {
  resolveFormSettings,
  resolveAvailability,
  resolveAccentColor,
  COLUMN_SPAN_CLASSES,
  FULL_WIDTH_FIELD_TYPES,
} from "@/lib/formSettings";
import { generateDynamicSchema } from "@/lib/generateDynamicSchema";
import { useAccess } from "@/hooks/useAccess";
import { isFieldVisible } from "@/lib/fieldVisibility";
import useRoleUsersRealtime from "@/hooks/socket/useRoleUsersRealtime";
import useRelationshipRealtime from "@/hooks/socket/useRelationshipRealtime";
import useFieldSql from "@/hooks/useFieldSql";
const DynamicFormRenderer = ({
  formSchema,
  initialValues,
  relationshipLabels,
  onSubmit,
  onCancel,
  isPending,
  submitText,
  mode,
  readOnly = false,
}) => {
  const formId = useId();
  useRoleUsersRealtime();
  useRelationshipRealtime();
  const [activeTabBySection, setActiveTabBySection] = useState({});
  const [errorSections, setErrorSections] = useState([]);
  const [errorTabs, setErrorTabs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({});
  const [collapsedTabs, setCollapsedTabs] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const formApiRef = useRef(null);
  const isBusy = Boolean(isPending) || isSubmitting;
  const {
    sections,
    fields: parsedFields,
    schema,
    defaultValues: fieldDefaults,
  } = useMemo(
    () => parseStructuredForm(formSchema),
    [formSchema]
  );
  const visibleSections = useMemo(() => {
    const hasShownField = (list) => list.length === 0 || list.some((f) => !f.isHidden);
    return sections
      .filter((s) => !s.isHidden)
      .map((s) => ({
        ...s,
        tabs: s.tabs.filter(
          (t) => !t.isHidden && hasShownField(parsedFields.filter((f) => f.tabId === t.id))
        ),
      }))
      .filter((s) => hasShownField(parsedFields.filter((f) => f.sectionId === s.id)));
  }, [sections, parsedFields]);
  const formSettings = useMemo(() => resolveFormSettings(formSchema), [formSchema]);
  const isMultiStep = formSettings.isMultiStep && visibleSections.length > 1;
  const lastStep = Math.max(visibleSections.length - 1, 0);
  const currentStep = Math.min(stepIndex, lastStep);
  const isLastStep = !isMultiStep || currentStep >= lastStep;
  const baseFields = useMemo(
    () =>
      relationshipLabels
        ? parsedFields.map((f) =>
            relationshipLabels[f.name] ? { ...f, initialOption: relationshipLabels[f.name] } : f
          )
        : parsedFields,
    [parsedFields, relationshipLabels]
  );
  // fields with "Options SQL" / "Default SQL": options and values come from another form's records
  const { fields: sqlFields, handleValuesChange: handleSqlValuesChange } = useFieldSql({
    fields: baseFields,
    formApiRef,
  });

  const availability = useMemo(() => resolveAvailability(formSchema), [formSchema]);
  const accentColor = useMemo(() => resolveAccentColor(formSchema), [formSchema]);

  const { isReady: isAccessReady, canForm } = useAccess();
  const permissionAction = mode === "edit" ? "update" : mode === "create" ? "create" : null;
  const moduleKey = formSchema?.module?.slug;
  const hasPermission =
    !permissionAction ||
    !isAccessReady ||
    canForm(moduleKey, formSchema?.slug, permissionAction) ||
    canForm(moduleKey, formSchema?.id, permissionAction);
  const isFormLocked = readOnly || !hasPermission;

  const fields = useMemo(
    () =>
      sqlFields.map((f) => {
        let next = f;
        if ((isFormLocked || f.layout?.readOnly) && !f.isReadonly) {
          next = {
            ...next,
            isReadonly: true,
            required: false,
            validations: { ...(next.validations || {}), required: false },
          };
        }
        const columns = f.layout?.columns;
        if (columns && !f.ui?.widthClass && !FULL_WIDTH_FIELD_TYPES.includes(f.type)) {
          next = { ...next, colSpan: COLUMN_SPAN_CLASSES[columns] };
        }
        return next;
      }),
    [sqlFields, isFormLocked]
  );
  const finalSchema = useMemo(() => (schema ? generateDynamicSchema(fields) : null), [schema, fields]);
  const defaultValues = useMemo(
    () => ({
      ...fieldDefaults,
      ...(initialValues || {}),
    }),
    [fieldDefaults, initialValues]
  );
  const formKey = useMemo(
    () => getFormStructureKey(fields),
    [fields]
  );
  const getActiveTabId = (section) => {
    const chosen = activeTabBySection[section.id];
    if (section.tabs.some((t) => t.id === chosen)) {
      return chosen;
    }
    const firstWithFields = section.tabs.find((t) =>
      fields.some((f) => f.tabId === t.id)
    );
    return (firstWithFields || section.tabs[0])?.id;
  };
  const formLevelFields = useMemo(
    () => fields.filter((f) => !f.tabId && !f.sectionId),
    [fields]
  );
  const handleFormError = (errors) => {
    const sectionsWithErrors = new Set();
    const tabsWithErrors = new Set();
    let firstError = null;
    fields.forEach((field) => {
      if (!errors[field.name]) return;
      if (field.sectionId) {
        sectionsWithErrors.add(field.sectionId);
      }
      if (field.tabId) {
        tabsWithErrors.add(field.tabId);
      }
      if (!firstError) {
        firstError = field;
      }
    });
    setErrorSections(Array.from(sectionsWithErrors));
    setErrorTabs(Array.from(tabsWithErrors));
    if (firstError?.sectionId) {
      setCollapsedSections((prev) => ({ ...prev, [firstError.sectionId]: false }));
    }
    if (firstError?.tabId) {
      setCollapsedTabs((prev) => ({ ...prev, [firstError.tabId]: false }));
    }
    if (isMultiStep && firstError) {
      const errorStep = firstError.sectionId
        ? visibleSections.findIndex((sec) => sec.id === firstError.sectionId)
        : 0;
      if (errorStep >= 0) setStepIndex(errorStep);
    }
    if (firstError?.sectionId && firstError.tabId) {
      setActiveTabBySection((prev) => ({
        ...prev,
        [firstError.sectionId]: firstError.tabId,
      }));
    }
  };
  const goNext = async () => {
    const api = formApiRef.current;
    const section = visibleSections[currentStep];
    if (!section) return;
    const values = api?.getValues?.() || {};
    const stepFields = fields.filter(
      (f) =>
        !f.isHidden &&
        (f.sectionId === section.id || (currentStep === 0 && !f.sectionId && !f.tabId)) &&
        !(typeof f.showIf === "function" && !f.showIf(values))
    );
    const isValid = api ? await api.trigger(stepFields.map((f) => f.name)) : true;
    if (!isValid) {
      const errors = {};
      stepFields.forEach((f) => {
        const error = api.getFieldState(f.name, api.formState).error;
        if (error) errors[f.name] = error;
      });
      handleFormError(errors);
      return;
    }
    setErrorSections([]);
    setErrorTabs([]);
    setStepIndex(Math.min(currentStep + 1, lastStep));
  };
  const handleKeyDown = (e) => {
    if (isLastStep || e.key !== "Enter" || e.target?.tagName !== "INPUT") return;
    e.preventDefault();
    goNext();
  };

  const handleSubmit = async (values) => {
    if (!isLastStep || isFormLocked) return;
    setErrorSections([]);
    setErrorTabs([]);
    setIsSubmitting(true);
    try {
      const cleaned = { ...values };
      fields.forEach((f) => {
        if (typeof f.showIf === "function" && !f.showIf(values)) delete cleaned[f.name];
      });
      await onSubmit?.(cleaned);
    } finally {
      setIsSubmitting(false);
    }
  };
  if (!availability.available) {
    return (
      <div role="alert" className="py-10 text-center text-sm text-amber-700">
        {availability.reason}
        {onCancel && (
          <div className="mt-4">
            <Button type="button" variant="outline" onClick={onCancel}>Close</Button>
          </div>
        )}
      </div>
    );
  }
  if (
    !schema ||
    (visibleSections.length === 0 && formLevelFields.length === 0)
  ) {
    return (
      <div className="py-10 text-center text-sm text-red-500">
        No sections or tabs found in this form. Please check the module
        configuration.
      </div>
    );
  }
  const renderLayout = ({ renderFieldCell, formValues = {} }) => {
    const hasShown = (list) =>
      list.length === 0 || list.some((f) => isFieldVisible(f, formValues));
    const liveSections = isMultiStep
      ? visibleSections
      : visibleSections
          .map((s) => ({
            ...s,
            tabs: s.tabs.filter((t) => hasShown(fields.filter((f) => f.tabId === t.id))),
          }))
          .filter((s) => hasShown(fields.filter((f) => f.sectionId === s.id)));
    const fieldGrid = (list, layout) => (
      <div
        data-layout={layout?.type}
        className={cn(
          "grid gap-4 grid-cols-12 p-4",
          layout?.isCard && "m-3 rounded-lg border border-border bg-card shadow-sm"
        )}
      >
        {list.map(renderFieldCell)}
      </div>
    );

    const renderTabPanel = (tab, hidden) => {
      const tabFields = fields.filter((f) => f.tabId === tab.id);
      return (
        <div key={tab.id} className={cn(hidden && "hidden")}>
          {tab.subtitle && (
            <p className="px-4 pt-3 text-xs text-muted-foreground">{tab.subtitle}</p>
          )}
          {tabFields.length > 0 ? (
            fieldGrid(tabFields, tab.layout)
          ) : (
            <p className="p-4 text-sm text-muted-foreground">No fields configured.</p>
          )}
        </div>
      );
    };
    return (
      <div className="col-span-12 flex flex-col gap-3" data-form-layout={formSettings.layout}>
        {isFormLocked && !readOnly && (
          <p role="status" className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            You do not have permission to {mode === "edit" ? "edit" : "create"} records in this form.
          </p>
        )}
        {formSettings.isArchived && (
          <p role="status" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            This form is archived. Changes may not be accepted.
          </p>
        )}
        {formSettings.description && (
          <p className="px-1 text-xs text-muted-foreground">{formSettings.description}</p>
        )}
        {formLevelFields.length > 0 && (
          <div className={cn("grid gap-4 grid-cols-12", isMultiStep && currentStep !== 0 && "hidden")}>
            {formLevelFields.map(renderFieldCell)}
          </div>
        )}
        {liveSections.map((section) => {
          const hasError = errorSections.includes(section.id);
          const SectionIcon =
            resolveIcon(section.icon) || LayoutGrid;
          const sectionFields = fields.filter(
            (f) =>
              !f.tabId &&
              f.sectionId === section.id
          );
          const activeTabId = getActiveTabId(section);

          // A single tab with its title turned off needs no tab bar at all
          const showTabBar = !(section.tabs.length === 1 && section.tabs[0].hideTitle);
          const sectionCollapsed = section.isCollapsible && !!collapsedSections[section.id];
          const showHeader = !section.hideTitle || section.isCollapsible;

          return (
            <section
              key={section.id}
              data-section-type={section.type}
              className={cn(
                "w-full",
                section.type === "FOOTER" && "border-t border-border pt-2",
                isMultiStep && visibleSections[currentStep]?.id !== section.id && "hidden"
              )}
            >
              {/* Section Header (not shown when the title is turned off in the section settings) */}
              {showHeader && (
              <div
                role={section.isCollapsible ? "button" : undefined}
                tabIndex={section.isCollapsible ? 0 : undefined}
                aria-expanded={section.isCollapsible ? !sectionCollapsed : undefined}
                onClick={
                  section.isCollapsible
                    ? () => setCollapsedSections((prev) => ({ ...prev, [section.id]: !prev[section.id] }))
                    : undefined
                }
                onKeyDown={
                  section.isCollapsible
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setCollapsedSections((prev) => ({ ...prev, [section.id]: !prev[section.id] }));
                        }
                      }
                    : undefined
                }
                className={cn(
                  "flex w-full items-center gap-3 border-b border-border px-1 py-3",
                  section.isCollapsible && "cursor-pointer select-none",
                  hasError && "text-red-500"
                )}
              >
                <SectionIcon
                  size={16}
                  style={!hasError && accentColor ? { color: accentColor } : undefined}
                  className={cn(
                    "shrink-0",
                    hasError
                      ? "text-red-500"
                      : "text-primary"
                  )}
                />

                <div className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {!section.hideTitle && section.name}
                  </span>
                  {section.subtitle && (
                    <span className="block truncate text-[11px] font-normal text-muted-foreground">
                      {section.subtitle}
                    </span>
                  )}
                </div>
                {hasError && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-red-500 animate-pulse" />
                )}
                {section.isCollapsible && (
                  <ChevronDown
                    size={16}
                    className={cn("shrink-0 transition-transform", sectionCollapsed && "-rotate-90")}
                  />
                )}
              </div>
              )}

              {/* Title is off but a subtitle is set: show the subtitle on its own */}
              {!showHeader && section.subtitle && (
                <p className="px-1 pt-2 text-xs text-muted-foreground">{section.subtitle}</p>
              )}

              <div className={cn(sectionCollapsed && "hidden")}>
                {sectionFields.length > 0 &&
                  fieldGrid(sectionFields, section.layout)}
                {section.tabs.length > 0 && section.layout?.isAccordion && (
                  <div className="flex flex-col">
                    {section.tabs.map((tab) => {
                      const open = !collapsedTabs[tab.id];
                      const TabIcon = resolveIcon(tab.icon) || Layers;
                      const tabHasError = errorTabs.includes(tab.id);
                      return (
                        <div key={tab.id} className="border-b border-border">
                          <button
                            type="button"
                            aria-expanded={open}
                            data-tab-id={tab.id}
                            onClick={() => setCollapsedTabs((prev) => ({ ...prev, [tab.id]: !prev[tab.id] }))}
                            className={cn(
                              "flex w-full items-center gap-2 px-4 py-2.5 text-left text-[13px] font-semibold",
                              tabHasError ? "text-red-500" : "text-foreground"
                            )}
                          >
                            <TabIcon size={14} className="shrink-0" />
                            <span className="flex-1 truncate">{tab.name}</span>
                            {tabHasError && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
                            <ChevronDown size={14} className={cn("shrink-0 transition-transform", !open && "-rotate-90")} />
                          </button>
                          {renderTabPanel(tab, !open)}
                        </div>
                      );
                    })}
                  </div>
                )}
                {section.tabs.length > 0 && !section.layout?.isAccordion && (
                  <>
                    {showTabBar && (
                    <div role="tablist" className="flex gap-1 overflow-x-auto scrollbar-hide border-b border-border bg-primary/5 px-3">
                      {section.tabs.map((tab) => {
                        const isActive =
                          activeTabId === tab.id;
                        const tabHasError =
                          errorTabs.includes(tab.id);
                        const TabIcon =
                          resolveIcon(tab.icon) || Layers;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            tabIndex={isActive ? 0 : -1}
                            data-tab-id={tab.id}
                            onKeyDown={(e) => {
                              const count = section.tabs.length;
                              const index = section.tabs.findIndex((t) => t.id === tab.id);
                              const target =
                                e.key === "ArrowRight" ? section.tabs[(index + 1) % count]
                                : e.key === "ArrowLeft" ? section.tabs[(index - 1 + count) % count]
                                : e.key === "Home" ? section.tabs[0]
                                : e.key === "End" ? section.tabs[count - 1]
                                : null;
                              if (!target) return;
                              e.preventDefault();
                              setActiveTabBySection((prev) => ({ ...prev, [section.id]: target.id }));
                              e.currentTarget.parentElement?.querySelector(`[data-tab-id="${target.id}"]`)?.focus();
                            }}
                            title={tab.name}
                            aria-label={tab.name}
                            onClick={() => {
                              if (isActive && tab.isCollapsible) {
                                setCollapsedTabs((prev) => ({ ...prev, [tab.id]: !prev[tab.id] }));
                                return;
                              }
                              setCollapsedTabs((prev) => ({ ...prev, [tab.id]: false }));
                              setActiveTabBySection((prev) => ({ ...prev, [section.id]: tab.id }));
                            }}
                            className={cn(
                              "relative flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-[13px] font-semibold transition-colors",
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground hover:text-foreground",
                              tabHasError &&
                                !isActive &&
                                "text-red-500"
                            )}
                          >
                            <TabIcon
                              size={14}
                              className="shrink-0"
                            />

                            {!tab.hideTitle && tab.name}
                            {tab.isCollapsible && (
                              <ChevronDown
                                size={12}
                                className={cn("shrink-0 transition-transform", isActive && collapsedTabs[tab.id] && "-rotate-90")}
                              />
                            )}

                            {isActive && (
                              <span className="absolute bottom-0 left-0 h-[2px] w-full bg-primary" />
                            )}
                            {tabHasError && (
                              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    )}

                    {section.tabs.map((tab) =>
                      renderTabPanel(
                        tab,
                        activeTabId !== tab.id || (tab.isCollapsible && collapsedTabs[tab.id])
                      )
                    )}
                  </>
                )}
                {section.tabs.length === 0 &&
                  sectionFields.length === 0 && (
                    <p className="p-4 text-sm text-muted-foreground">
                      No fields configured.
                    </p>
                  )}
              </div>
            </section>
          );
        })}
      </div>
    );
  };
  return (
    <div className="flex flex-col w-full h-full min-h-0 gap-4">
      <div className="flex-1 min-h-0 overflow-y-auto" onKeyDown={handleKeyDown}>
        {isMultiStep && (
          <div className="px-1 pb-3" aria-live="polite">
            {formSettings.showProgressBar && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={1} aria-valuemax={visibleSections.length} aria-valuenow={currentStep + 1}>
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${((currentStep + 1) / visibleSections.length) * 100}%` }}
                />
              </div>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Step {currentStep + 1} of {visibleSections.length} · {visibleSections[currentStep]?.name}
            </p>
          </div>
        )}
        <DynamicForm
          formApiRef={formApiRef}
          gridStyles={formSettings.layout === "horizontal" ? "col-span-12" : undefined}
          key={formKey}
          formId={formId}
          schema={finalSchema || schema}
          fields={fields}
          renderLayout={renderLayout}
          hideSubmit
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          onFormError={handleFormError}
          onValuesChange={(values, changedName) => {
            handleSqlValuesChange(values, changedName);
            if (errorSections.length > 0) {
              setErrorSections([]);
            }
            if (errorTabs.length > 0) {
              setErrorTabs([]);
            }
          }}
          isPending={isPending}
          containerClass="pb-2"
        />
      </div>
      <div className="sticky bottom-0 z-30 flex w-full shrink-0 items-center justify-center gap-2 border-t border-border bg-muted px-4 py-3">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isBusy}
            className="min-w-24"
          >
            Cancel
          </Button>
        )}
        {isMultiStep && currentStep > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStepIndex(currentStep - 1)}
            disabled={isBusy}
            className="min-w-24"
          >
            Back
          </Button>
        )}
        {!isLastStep && (
          <Button
            type="button"
            onClick={goNext}
            disabled={isBusy}
            className="min-w-24 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Next
          </Button>
        )}
        {isLastStep && !isFormLocked && (
        <ButtonLoading
          type="submit"
          form={formId}
          text={
            submitText ||
            formSettings.submitButtonText ||
            "Save"
          }
          loading={isBusy}
          disabled={isBusy}
          className="min-w-24 bg-primary text-primary-foreground hover:bg-primary/90"
        />
        )}
      </div>
    </div>
  );
};
export default DynamicFormRenderer;