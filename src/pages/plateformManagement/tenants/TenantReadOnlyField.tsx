type TenantReadOnlyFieldProps = {
  name: string;
  label: string;
  value: string;
};

const TenantReadOnlyField = ({ name, label, value }: TenantReadOnlyFieldProps) => (
  <div className="col-span-12 min-w-0">
    <label
      htmlFor={name}
      className="mb-1 block text-xs font-medium text-muted-foreground"
    >
      {label}
    </label>
    <input
      id={name}
      name={name}
      type="text"
      value={value}
      readOnly
      aria-readonly="true"
      className="w-full rounded-md border border-border bg-muted/50 px-3 py-2 text-sm text-foreground"
    />
  </div>
);

export default TenantReadOnlyField;
