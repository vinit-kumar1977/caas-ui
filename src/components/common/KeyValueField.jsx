import React, { useState, useEffect } from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2 } from 'lucide-react';

export default function KeyValueField({ name, label, description, required, control }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <KeyValueInput field={field} label={label} description={description} required={required} />
      )}
    />
  );
}

function KeyValueInput({ field, label, description, required }) {
  const [pairs, setPairs] = useState(() => {
    const val = field.value;
    if (val && typeof val === 'object' && Object.keys(val).length > 0) {
      return Object.entries(val).map(([k, v]) => ({ key: k, value: String(v) }));
    }
    return [{ key: '', value: '' }];
  });

  const updateForm = (newPairs) => {
    const newObj = {};
    newPairs.forEach(p => {
      if (p.key.trim() !== '') {
        newObj[p.key.trim()] = p.value;
      }
    });
    field.onChange(newObj);
  };

  const handleUpdate = (index, fieldName, val) => {
    const newPairs = [...pairs];
    newPairs[index][fieldName] = val;
    setPairs(newPairs);
    updateForm(newPairs);
  };

  const addRow = () => {
    const newPairs = [...pairs, { key: '', value: '' }];
    setPairs(newPairs);
    updateForm(newPairs);
  };

  const removeRow = (index) => {
    const newPairs = pairs.filter((_, i) => i !== index);
    if (newPairs.length === 0) newPairs.push({ key: '', value: '' });
    setPairs(newPairs);
    updateForm(newPairs);
  };

  const validPairsCount = pairs.filter(p => p.key.trim() !== '').length;

  return (
    <FormItem className="flex flex-col gap-0 space-y-0 w-full">
      {label && (
        <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">
          {label} {required && <span className="text-red-500">*</span>}
        </FormLabel>
      )}
      <FormControl>
        <div className="border rounded p-2 space-y-2 bg-background shadow-sm">
          {pairs.map((pair, index) => (
            <div key={index} className="flex items-center gap-3">
              <Input
                placeholder="Key (Ex. layout)"
                value={pair.key}
                onChange={(e) => handleUpdate(index, 'key', e.target.value)}
                className="flex-1 bg-secondary/30"
              />
              <Input
                placeholder="Enter Value"
                value={pair.value}
                onChange={(e) => handleUpdate(index, 'value', e.target.value)}
                className="flex-1 bg-secondary/30"
              />
              
              {index === 0 ? (
                <button
                  type="button"
                  onClick={addRow}
                  className="p-2 shrink-0 rounded-full hover:bg-secondary text-foreground transition-colors"
                  title="Add Key-Value Pair"
                >
                  <PlusCircle size={18} strokeWidth={2.5} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  className="p-2 shrink-0 rounded-full hover:bg-red-100 text-red-500 transition-colors"
                  title="Remove"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}
          
          <div className="text-[10px] font-medium text-muted-foreground pt-1 border-t">
            {validPairsCount} key-value pair{validPairsCount !== 1 ? 's' : ''} added
          </div>
        </div>
      </FormControl>
      {description && <FormDescription>{description}</FormDescription>}
      <FormMessage />
    </FormItem>
  );
}