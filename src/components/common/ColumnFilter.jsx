import * as React from "react";
import {
  X,
  ChevronDown,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { CiFilter } from "react-icons/ci";

export const OPERATORS = {
  text: [
    { value: "contains", label: "Contains" },
    { value: "equals", label: "Equals" },
    { value: "in", label: "In" },
    { value: "notin", label: "Not In" },
    { value: "notEquals", label: "Not Equals" },
    { value: "startsWith", label: "Starts With" },
    { value: "endsWith", label: "Ends With" },
    { value: "greaterThan", label: "Greater Than" },
    { value: "greaterThanOrEqual", label: "Greater Than or Equal" },
    { value: "lessThan", label: "Less Than" },
    { value: "lessThanOrEqual", label: "Less Than or Equal" },
    { value: "between", label: "Between" },
    { value: "empty", label: "Is Empty" },
    { value: "notEmpty", label: "Is Not Empty" },
  ],

  number: [
    { value: "equals", label: "Equals" },
    { value: "notEquals", label: "Not Equals" },
    { value: "greaterThan", label: "Greater Than" },
    { value: "greaterThanOrEqual", label: "Greater Than or Equal" },
    { value: "lessThan", label: "Less Than" },
    { value: "lessThanOrEqual", label: "Less Than or Equal" },
    { value: "between", label: "Between" },
  ],

  date: [
    { value: "equals", label: "On" },
    { value: "before", label: "Before" },
    { value: "after", label: "After" },
    { value: "between", label: "Between" },
  ],

  select: [
    { value: "equals", label: "Is" },
    { value: "notEquals", label: "Is Not" },
    { value: "in", label: "Is Any Of" },
    { value: "notIn", label: "Is None Of" },
  ],

  boolean: [
    { value: "equals", label: "Is" },
  ],
};

export default function ColumnFilter({ column, onApply }) {
  const [open, setOpen] = React.useState(false);

  const [search, setSearch] = React.useState("");

  const [operator, setOperator] = React.useState(
    getDefaultOperator(column?.fieldType),
  );

  const [value, setValue] = React.useState("");

  const [conditions, setConditions] = React.useState([]);

  const [sortDirection, setSortDirection] = React.useState(null);

  const fieldType = column?.fieldType || "text";

  const operators = OPERATORS[fieldType] || OPERATORS.text;

  const options = column?.options || [];

  const filteredOptions = options.filter((item) =>
    String(item.label ?? item)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleApply = () => {
    onApply?.({
      columnKey: column.key,
      search,
      operator,
      value,
      conditions,
      sortDirection,
    });

    setOpen(false);
  };

  const handleClear = () => {
    setSearch("");
    setValue("");
    setConditions([]);
    setSortDirection(null);

    onApply?.({
      columnKey: column.key,
      search: "",
      operator: null,
      value: null,
      conditions: [],
      sortDirection: null,
    });
  };

  const addCondition = () => {
    if (!operator || !value) return;

    setConditions((prev) => [
      ...prev,
      {
        operator,
        value,
      },
    ]);

    setValue("");
  };

  return (
    <Popover open={open} style={{ left: "100px" }} onOpenChange={setOpen}>

      <PopoverTrigger
        render={
          <button
            type="button"
            className={`flex h-6 w-6 items-center justify-center rounded transition-colors hover:bg-primary/10
        ${search || value || conditions.length || sortDirection
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground"
              }
      `}
          >
            <CiFilter size={13} />
          </button>
        }
      />

      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={3}
        className="w-[200px] overflow-hidden rounded p-0 border-0"
      >
        {/* SEARCH */}
        {/* {column.searching === true && (
          <div className={`${(column.filtering === true && column.searching === false)?'p-3':'p-1'}`}>
            <div className="relative">
              <Search
                size={13}
                className="
                absolute
                left-1
                top-1/2
                -translate-y-1/2
                text-muted-foreground
              "
              />

              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ fontSize: "12px" }}
                placeholder={`Search ${column.label}...`}
                className="
                h-6
                w-full
                rounded
                border
                bg-muted/30
                pl-5
                pr-8
                text-sm
                outline-none
                transition
                focus:border-primary
              "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="
                  absolute
                  right-2
                  top-1/2
                  -translate-y-1/2
                  text-muted-foreground
                  hover:text-foreground
                "
                >
                  <X size={14} className="text-red-500" />
                </button>
              )}
            </div>
          </div>
        )} */}

        {/* SEARCH RESULTS */}
        {/* {search && options.length > 0 && (
          <div className="max-h-40 overflow-y-auto border-b p-2">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Matching values
            </p>

            {filteredOptions.length > 0 ? (
              filteredOptions.map((item) => {
                const label = item.label ?? item;
                const itemValue = item.value ?? item;

                const selected =
                  value === itemValue;

                return (
                  <button
                    key={itemValue}
                    type="button"
                    onClick={() =>
                      setValue(itemValue)
                    }
                    className="
                      flex
                      w-full
                      items-center
                      justify-between
                      rounded-md
                      px-2
                      py-2
                      text-left
                      text-sm
                      hover:bg-accent
                    "
                  >
                    <span>{label}</span>

                    {selected && (
                      <Check
                        size={15}
                        className="text-primary"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="px-2 py-3 text-xs text-muted-foreground">
                No matching values
              </div>
            )}
          </div>
        )} */}

        {/* FILTER */}
        {column.filtering === true && (
          <div className="p-1 -mt-2">
            {/* <div className="-mb-2.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Filter
            </span>

            {conditions.length > 0 && (
              <button
                type="button"
                onClick={() => setConditions([])}
                className="text-xs text-destructive"
              >
                Clear conditions
              </button>
            )}
          </div> */}
            <span className="p-0 m-0" style={{ fontSize: "10px" }}>
              Filters
            </span>
            {/* OPERATOR */}
            <div className="relative mb-1">
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                style={{ fontSize: "11px" }}
                className="
                h-6
                w-full
                appearance-none
                rounded
                border
                bg-background
                px-1
                pr-8
                text-sm
                outline-none
                focus:border-primary
              "
              >
                {operators.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="
                pointer-events-none
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-muted-foreground
              "
              />
            </div>

            {/* VALUE */}
            {!["isEmpty", "isNotEmpty"].includes(operator) && (
              <FilterInput
                fieldType={fieldType}
                operator={operator}
                value={value}
                onChange={setValue}
                options={options}
              />
            )}

            {/* CONDITIONS */}
            {conditions.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {conditions.map((condition, index) => (
                  <div
                    key={index}
                    className="
                    flex
                    items-center
                    justify-between
                    rounded-md
                    bg-muted/50
                    px-1
                    py-1.5
                    text-xs
                  "
                  >
                    <span>
                      {formatOperator(condition.operator)}{" "}
                      <strong>{condition.value}</strong>
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setConditions((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <X size={13} className="text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* ADD CONDITION */}
            {!["isEmpty", "isNotEmpty"].includes(operator)}
          </div>
        )}

        {/* FOOTER */}
        {column.filtering === true && (
          <div className="flex items-center justify-end gap-1 border-t bg-muted/30 p-1">
            <button
              type="button"
              onClick={handleApply}
              className="
              rounded
              bg-primary
              px-2
              py-1
              text-xs
              font-medium
              text-primary-foreground
              hover:bg-primary/90
            "
            >
              Apply
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="
              rounded
              bg-red-500
              px-2
              py-1
              text-xs
              hover:bg-background
              text-primary-foreground
              hover:bg-red-600
            "
            >
              Clear
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/* ---------------- HELPERS ---------------- */

function FilterInput({ fieldType, operator, value, onChange, options = [] }) {
  if (fieldType === "select") {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ fontSize: "12px" }}
        className="
          h-6
          w-full
          rounded-lg
          border
          bg-background
          px-1
          text-sm
          outline-none
        "
      >
        <option value="">Select value</option>

        {options.map((item) => (
          <option key={item.value ?? item} value={item.value ?? item}>
            {item.label ?? item}
          </option>
        ))}
      </select>
    );
  }

  if (fieldType === "boolean") {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border bg-background px-1 text-sm"
      >
        <option value="">Select value</option>
        <option value="true">True</option>
        <option value="false">False</option>
      </select>
    );
  }

  // "Between" / "In" take a comma separated list ("10,20"), which a number or date input cannot hold
  const isListOperator = ["between", "in", "notin", "notIn"].includes(operator);

  return (
    <input
      type={
        isListOperator
          ? "text"
          : fieldType === "number" || fieldType === "currency"
            ? "number"
            : fieldType === "date"
              ? "date"
              : "text"
      }
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={
        isListOperator
          ? fieldType === "date"
            ? "2026-01-01,2026-01-31"
            : operator === "between"
              ? "10,20"
              : "a,b,c"
          : "Enter value..."
      }
      style={{ fontSize: "12px" }}
      className="
        h-6
        w-full
        rounded
        border
        bg-background
        px-1
        text-sm
        outline-none
        focus:border-primary
      "
    />
  );
}

function getDefaultOperator(fieldType) {
  if (fieldType === "number") return "equals";
  if (fieldType === "date") return "equals";
  if (fieldType === "select") return "equals";
  if (fieldType === "boolean") return "equals";

  return "contains";
}

function formatOperator(operator) {
  return operator
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase());
}
