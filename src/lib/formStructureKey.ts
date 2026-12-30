
export const getFormStructureKey = (fields = []) =>
  JSON.stringify(
    fields.map((field) => [
      field.name,
      field.type,
      field.tabId,
      field.sectionId,
      Boolean(field.required),
      Boolean(field.isHidden),
      Boolean(field.isReadonly),
      field.validations ?? null,
      field.config ?? null,
      field.initialOption ?? null,
    ])
  );