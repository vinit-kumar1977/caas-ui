import React, { useState } from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2 } from 'lucide-react';

const createPair = (key, value) => {
  const valueType = typeof value === 'string' ? 'text' : 'json';
  const serializedValue = valueType === 'text' ? value : JSON.stringify(value);
  return {
    key,
    value: serializedValue ?? '',
    valueType,
  };
};

const createEmptyPair = () => ({ key: '', value: '', valueType: 'auto' });

export default function KeyValueField({
  name,
  label,
  description,
  required,
  disabled = false,
  readOnly = false,
  control,
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <KeyValueInput
          field={field}
          label={label}
          description={description}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
        />
      )}
    />
  );
}

function KeyValueInput({
  field,
  label,
  description,
  required,
  disabled,
  readOnly,
}) {
  const isLocked = disabled || readOnly;
  const [pairs, setPairs] = useState(() => {
    const val = field.value;
    if (val && typeof val === 'object' && Object.keys(val).length > 0) {
      return Object.entries(val).map(([key, value]) => createPair(key, value));
    }
    return isLocked ? [] : [createEmptyPair()];
  });

  const updateForm = (newPairs) => {
    const newObj: Record<string, unknown> = Object.create(null);
    newPairs.forEach(p => {
      if (p.key.trim() !== '') {
        if (p.valueType === 'text') {
          newObj[p.key.trim()] = p.value;
        } else {
          try {
            newObj[p.key.trim()] = JSON.parse(p.value);
          } catch {
            newObj[p.key.trim()] = p.value;
          }
        }
      }
    });
    field.onChange(newObj);
  };

  const handleUpdate = (index, fieldName, val) => {
    if (isLocked) return;
    const newPairs = [...pairs];
    newPairs[index][fieldName] = val;
    if (fieldName === 'value') newPairs[index].valueType = 'auto';
    setPairs(newPairs);
    updateForm(newPairs);
  };

  const addRow = () => {
    if (isLocked) return;
    const newPairs = [...pairs, createEmptyPair()];
    setPairs(newPairs);
    updateForm(newPairs);
  };

  const removeRow = (index) => {
    if (isLocked) return;
    const newPairs = pairs.filter((_, i) => i !== index);
    if (newPairs.length === 0) newPairs.push(createEmptyPair());
    setPairs(newPairs);
    updateForm(newPairs);
  };

  return (
    <FormItem className="flex flex-col gap-0 space-y-0 w-full">
      {label && (
        <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
          {label} {required && <span className="text-red-500">*</span>}
        </FormLabel>
      )}
      <FormControl>
        <div className="border rounded p-1 space-y-1 bg-background shadow-sm">
          {pairs.map((pair, index) => (
            <div key={index} className="flex items-center gap-1">
              <Input
                placeholder="Key (Ex. layout)"
                value={pair.key}
                onChange={(e) => handleUpdate(index, 'key', e.target.value)}
                disabled={disabled && !readOnly}
                readOnly={readOnly}
                className="flex-1 bg-secondary/30"
              />
              <Input
                placeholder="Text, boolean, number, JSON, or array"
                value={pair.value}
                onChange={(e) => handleUpdate(index, 'value', e.target.value)}
                disabled={disabled && !readOnly}
                readOnly={readOnly}
                className="flex-1 bg-secondary/30"
              />
              {!isLocked && index === 0 ? (
                <button
                  type="button"
                  onClick={addRow}
                  className="p-0 shrink-0 rounded-full hover:bg-secondary text-foreground transition-colors"
                  title="Add Key-Value Pair"
                >
                  <PlusCircle size={18} strokeWidth={2.5} />
                </button>
              ) : !isLocked ? (
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  className="p-0 shrink-0 rounded-full hover:bg-red-100 text-red-500 transition-colors"
                  title="Remove"
                >
                  <Trash2 size={18} />
                </button>
              ) : null}
            </div>
          ))}
          {isLocked && pairs.length === 0 && (
            <p className="px-2 py-1 text-xs text-muted-foreground">
              No settings configured.
            </p>
          )}
        </div>
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  );
}