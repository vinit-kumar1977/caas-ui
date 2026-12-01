import Readmore from "@/components/common/Readmore";
export default function FieldWrapper({
  name,
  label,
  required,
  children,
}) {
  return (
    <div className="w-full min-w-0">
      {label && (
        <label
          htmlFor={name}
          className="mb-0 block text-[11px] font-semibold text-gray-700"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>
      )}

      {children}
    </div>
  );
}

const readOnlyClass =
  "w-full rounded-md cursor-not-allowed border border-gray-200 bg-gray-50 px-1.5 py-1 text-[11px] text-gray-700 outline-none";

export function TextField({ config, field }) {
  const value = field?.value;

  return (
    <FieldWrapper {...config}>
      <input
        id={config.name}
        name={field?.name ?? config.name}
        type="text"
        value={
          value == null
            ? ""
            : typeof value === "object"
              ? value.name ?? ""
              : String(value)
        }
        readOnly
        tabIndex={-1}
        className={readOnlyClass}
      />
    </FieldWrapper>
  );
}

export function EmailField({ config, field }) {
  return (
    <FieldWrapper {...config}>
      <input
        id={config.name}
        name={field?.name ?? config.name}
        type="email"
        value={field?.value ?? ""}
        readOnly
        tabIndex={-1}
        className={readOnlyClass}
      />
    </FieldWrapper>
  );
}

export function NumberField({ config, field }) {
  return (
    <FieldWrapper {...config}>
      <input
        id={config.name}
        name={field?.name ?? config.name}
        type="number"
        value={field?.value ?? ""}
        readOnly
        tabIndex={-1}
        className={readOnlyClass}
      />
    </FieldWrapper>
  );
}

export function PhoneField({ config, field }) {
  return (
    <FieldWrapper {...config}>
      <input
        id={config.name}
        name={field?.name ?? config.name}
        type="tel"
        value={field?.value ?? ""}
        readOnly
        tabIndex={-1}
        className={readOnlyClass}
      />
    </FieldWrapper>
  );
}

export function TextareaField({ config, field }) {
  return (
    <FieldWrapper {...config}>
      <div
        id={config.name}
        className={readOnlyClass}
        style={{ minHeight: `${(config.rows ?? 3) * 1.5}em` }}
      >
        <Readmore text={field?.value} variant="detail" fallback={null} />
      </div>
    </FieldWrapper>
  );
}

export function CheckboxField({ config, field }) {
  const selectedValues = Array.isArray(field?.value)
    ? field.value.map(String)
    : [];

  return (
    <FieldWrapper {...config}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2 py-0.5">
        {(config.options ?? []).length > 0 ? (
          config.options.map((option,index) => (
            <label
              key={index}
              className="flex items-center gap-1 text-[11px] text-gray-700"
            >
              <input
                type="checkbox"
                name={field?.name ?? config.name}
                value={option.value}
                checked={selectedValues.includes(
                  String(option.value)
                )}
                disabled
                tabIndex={-1}
                className="h-3 w-3 rounded border-gray-300"
              />

              <span>{option.label}</span>
            </label>
          ))
        ) : (
          <span className="text-sm text-gray-500">
            No options available
          </span>
        )}
      </div>
    </FieldWrapper>
  );
}

export function RadioField({ config, field }) {
  const value = field?.value ?? "";

  return (
    <FieldWrapper
      name={field?.name || config?.name}
      label={config?.label}
      required={false}
    >
      <div className="flex flex-wrap gap-x-2 gap-y-1 p-1">
        {(config?.options || []).map((option,index) => {
          const optionValue = option.value ?? option.id;
          const isSelected =
            String(value) === String(optionValue);

          return (
            <label
              key={index}
              className="inline-flex items-center gap-1 text-[11px] text-gray-700"
            >
              <input
                type="radio"
                name={field?.name || config?.name}
                value={optionValue}
                checked={isSelected}
                disabled
                readOnly
                className="h-3 w-3 accent-blue-600"
              />

              <span>{option.label ?? option.name ?? optionValue}</span>
            </label>
          );
        })}
      </div>
    </FieldWrapper>
  );
}

export function FileField({ config, field }) {
  const value = field?.value;
  const imageUrl = typeof value === "string"? value: value?.url ?? value?.path ?? value?.fileUrl ?? "";
  const fileName = typeof value === "object" ? value?.name ?? value?.fileName : "";
  return (
    <FieldWrapper {...config}>
      <div className="flex items-center gap-2 py-1">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={config.label || "Profile"}
            className="h-10 w-10 rounded-full border border-gray-200 object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-xs font-semibold text-gray-500">
            {config.label?.charAt(0)?.toUpperCase() || "U"}
          </div>
        )}

        {fileName && (
          <span className="max-w-[180px] truncate text-[11px] text-gray-600">
            {fileName}
          </span>
        )}
      </div>
    </FieldWrapper>
  );
}