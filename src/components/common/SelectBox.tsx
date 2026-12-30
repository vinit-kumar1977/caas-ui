import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import Selection from "./Selection";
import { getMissingOptionValues } from "@/lib/optionUtils";

const SelectBox = ({
  name,
  label,
  required = false,
  options = [],
  placeholder,
  isMulti = false,
  disabled = false,
  readOnly = false,
  isLoading = false,
  cateText,
  onLoadMore,
  hasMore,
  isFetchingMore,
  onSearch,
  icon,
  isPreview = false,
  previewFieldType = "text",
  warnMissingOption = false,
}) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col w-full gap-0 space-y-0">
          {label && (
            <label
              htmlFor={name}
              className="text-[10px] font-medium text-start block text-foreground/90"
            >
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}

          <FormControl>
            <Selection
              disabled={disabled}
              readOnly={readOnly}
              isLoading={isLoading}
              options={options}
              placeholder={placeholder}
              isMulti={isMulti}
              selected={field.value}
              cateText={cateText}
              setSelected={field.onChange}
              onLoadMore={onLoadMore}
              hasMore={hasMore}
              isFetchingMore={isFetchingMore}
              onSearch={onSearch}
              icon={icon}
              isPreview={isPreview}
              previewFieldType={previewFieldType}
            />
          </FormControl>

          {warnMissingOption && getMissingOptionValues(field.value, options).length > 0 && (
            <p className="mt-1 text-[11px] text-amber-600">
              The selected option is no longer available. Please choose another one.
            </p>
          )}

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default SelectBox;