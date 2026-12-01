export const flattenDynamicSchema = (schema) => {
  if (!schema?.sections && !schema?.fields) return [];

  const fields = [];

  // Fields create
  (schema.fields || []).forEach((field) => {
    fields.push({
      name: field.key,
      label: field.displayName,
      type: field.fieldType || "text",
      placeholder: field.placeholder || "",
      required: !!field.isRequired,
      tabId: null,
      sectionId: null,
      group: null,
      options:
        field.options?.map((opt) => ({
          label: opt.label,
          value: opt.key,
        })) || [],
    });
  });

  (schema.sections || []).forEach((section) => {
    section.tabs?.forEach((tab) => {
      tab.fields?.forEach((field) => {
        fields.push({
          name: field.key,
          label: field.displayName,
          type: field.fieldType || "text",
          placeholder: field.placeholder || "",
          required: !!field.isRequired,
          tabId: tab.id,
          sectionId: section.id,
          group: tab.name,
          options:
            field.options?.map((opt) => ({
              label: opt.label,
              value: opt.key,
            })) || [],
        });
      });
    });
  });

  return fields;
};