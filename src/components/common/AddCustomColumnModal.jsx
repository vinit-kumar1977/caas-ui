import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle, Loader2, Save, Pencil } from 'lucide-react';
import api from '@/services/api';
import { useCreate } from '@/hooks/api';

const TYPE_LABELS = {
  text: 'Text',
  number: 'Number',
  date: 'Date',
  select: 'Dropdown (Select)',
  textarea: 'Textarea (Multi-line)',
  file: 'Attachment',
};

const AddCustomColumnModal = ({ isOpen, onClose, formKey, editField = null }) => {
  const isEditMode = Boolean(editField);
  const { mutateAsync: createCustomField, isPending: isCreating } = useCreate('/custom-fields', ['custom-fields', formKey], 'Custom Column');

  const [label, setLabel] = useState('');
  const [key, setKey] = useState('');
  const [isKeyCustomized, setIsKeyCustomized] = useState(false);
  const [type, setType] = useState('text');
  const [optionsText, setOptionsText] = useState('');
  const [isMulti, setIsMulti] = useState(false);
  const [required, setRequired] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // In edit mode, these track existing (locked) options vs new ones
  const [existingOptions, setExistingOptions] = useState([]);
  const [newOptionsText, setNewOptionsText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setIsSaving(false);

      if (editField) {
        // Populate fields from the existing field being edited
        setLabel(editField.label || '');
        setKey(editField.key || '');
        setIsKeyCustomized(true);
        setType(editField.type || 'text');
        setRequired(Boolean(editField.required));
        setIsMulti(Boolean(editField.is_multiselect));
        // Store existing options separately (locked, non-editable)
        const opts = Array.isArray(editField.options) ? editField.options : [];
        setExistingOptions(opts);
        setNewOptionsText('');
        setOptionsText(''); // Not used in edit mode for select
      } else {
        // Reset for add mode
        setLabel('');
        setKey('');
        setIsKeyCustomized(false);
        setType('text');
        setOptionsText('');
        setIsMulti(false);
        setRequired(false);
        setExistingOptions([]);
        setNewOptionsText('');
      }
    }
  }, [isOpen, editField]);

  // Automatically derive key from label if not manually changed (add mode only)
  const handleLabelChange = (e) => {
    const newLabel = e.target.value;
    setLabel(newLabel);
    if (!isEditMode && !isKeyCustomized) {
      let slug = newLabel
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .slice(0, 64);
      if (type === 'file' || slug === 'attachment' || slug === 'attachments') {
        if (slug && !slug.startsWith('custom_')) {
          slug = `custom_${slug}`;
        }
      }
      setKey(slug);
    }
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    if (!isEditMode && !isKeyCustomized && newType === 'file') {
      setKey((prev) => {
        if (!prev) return 'custom_attachment';
        if (!prev.startsWith('custom_')) return `custom_${prev}`;
        return prev;
      });
    }
  };

  const handleKeyChange = (e) => {
    setIsKeyCustomized(true);
    setKey(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const cleanLabel = label.trim();
    let cleanKey = key.trim();
    if (type === 'file' && (cleanKey === 'attachment' || cleanKey === 'attachments')) {
      cleanKey = `custom_${cleanKey}`;
    }

    if (!cleanLabel) {
      setError('Field Label is required.');
      return;
    }
    if (!cleanKey) {
      setError('Column Key is required.');
      return;
    }
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cleanKey)) {
      setError('Key must contain only letters, numbers, hyphens, and underscores (max 64 chars).');
      return;
    }

    let parsedOptions = [];
    if (type === 'select') {
      if (isEditMode) {
        // Merge existing options with new ones
        const newOpts = newOptionsText
          .split(/[,\n]/)
          .map((opt) => opt.trim())
          .filter(Boolean);
        // Deduplicate: only add new options that don't already exist
        const uniqueNew = newOpts.filter(
          (opt) => !existingOptions.some((ex) => ex.toLowerCase() === opt.toLowerCase())
        );
        parsedOptions = [...existingOptions, ...uniqueNew];
      } else {
        parsedOptions = optionsText
          .split(/[,\n]/)
          .map((opt) => opt.trim())
          .filter(Boolean);
        if (parsedOptions.length === 0) {
          setError('Please enter at least one option for the dropdown.');
          return;
        }
      }
    }

    try {
      setIsSaving(true);
      // Fetch existing fields
      const res = await api.get('/custom-fields', { params: { form: formKey } });
      const existing = res?.data?.data?.fields ?? [];

      if (isEditMode) {
        // Update mode: find the field by key and update its properties
        const updatedFields = existing.map((f) => {
          if (f.key === cleanKey) {
            return {
              ...f,
              label: cleanLabel,
              required: Boolean(required),
              is_multiselect: type === 'select' ? Boolean(isMulti) : f.is_multiselect,
              options: type === 'select' ? parsedOptions : f.options,
            };
          }
          return f;
        });

        await createCustomField({
          body: {
            form: formKey,
            fields: updatedFields,
          },
        });

        // Dispatch event for instant UI update
        window.dispatchEvent(
          new CustomEvent('custom-fields-updated', {
            detail: { form: formKey, fields: updatedFields },
          })
        );

      } else {
        // Add mode: check for duplicate key
        if (existing.some((f) => f.key === cleanKey && !f.isDeleted)) {
          setError(`A custom field with key "${cleanKey}" already exists.`);
          setIsSaving(false);
          return;
        }

        const newField = {
          key: cleanKey,
          label: cleanLabel,
          type: type,
          required: Boolean(required),
          options: type === 'select' ? parsedOptions : undefined,
          is_multiselect: type === 'select' ? Boolean(isMulti) : false,
          sort_order: existing.length + 1,
          isActive: true,
        };

        const updatedFields = [...existing, newField];

        await createCustomField({
          body: {
            form: formKey,
            fields: updatedFields,
          },
        });

        // Dispatch event with full updatedFields array for instant zero-latency UI update
        window.dispatchEvent(
          new CustomEvent('custom-fields-updated', {
            detail: { form: formKey, field: newField, fields: updatedFields },
          })
        );

      }

      onClose();
    } catch (err) {
      console.error('Failed to save custom field:', err);
      const msg = err?.response?.data?.message || err?.message || 'Failed to save custom field';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {isEditMode ? 'Edit Custom Column' : 'Add Custom Column'}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isEditMode
                ? 'Edit the column name and options. Type and key cannot be changed.'
                : 'Create a custom field that will appear in the table and forms.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-2.5 text-xs text-destructive">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Field Label <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={label}
              onChange={handleLabelChange}
              placeholder="e.g. Priority, Department, Target Date"
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Column Key <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={key}
              onChange={handleKeyChange}
              placeholder="e.g. priority"
              disabled={isEditMode}
              className={`w-full rounded-md border border-input px-3 py-1.5 text-xs text-foreground font-mono placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring ${
                isEditMode
                  ? 'bg-muted/50 cursor-not-allowed opacity-70'
                  : 'bg-background'
              }`}
              required
            />
            {isEditMode ? (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Key cannot be changed after creation.
              </p>
            ) : (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Unique identifier (letters, numbers, hyphens, underscores).
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Data Type <span className="text-destructive">*</span>
            </label>
            {isEditMode ? (
              <div className="w-full rounded-md border border-input bg-muted/50 px-3 py-1.5 text-xs text-foreground cursor-not-allowed opacity-70">
                {TYPE_LABELS[type] || type}
              </div>
            ) : (
              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="date">Date</option>
                <option value="select">Dropdown (Select)</option>
                <option value="textarea">Textarea (Multi-line)</option>
                <option value="file">Attachment</option>
              </select>
            )}
            {isEditMode && (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Type cannot be changed after creation.
              </p>
            )}
          </div>

          {type === 'select' && (
            <div className="space-y-2 p-2.5 rounded-md bg-muted/40 border border-border">
              {isEditMode ? (
                <>
                  {/* Show existing options as read-only chips */}
                  {existingOptions.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-foreground mb-1.5">
                        Existing Options
                        <span className="ml-1 text-[9px] text-muted-foreground font-normal">(cannot be edited)</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {existingOptions.map((opt, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Input for adding new options */}
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Add More Options
                    </label>
                    <textarea
                      value={newOptionsText}
                      onChange={(e) => setNewOptionsText(e.target.value)}
                      placeholder="Enter new options separated by commas or new lines"
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      New options will be appended to the existing list.
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">
                    Dropdown Options <span className="text-destructive">*</span>
                  </label>
                  <textarea
                    value={optionsText}
                    onChange={(e) => setOptionsText(e.target.value)}
                    placeholder="Enter options separated by commas or new lines (e.g. High, Medium, Low)"
                    rows={2}
                    className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 cursor-pointer text-xs text-foreground select-none">
                <input
                  type="checkbox"
                  checked={isMulti}
                  onChange={(e) => setIsMulti(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-input accent-primary"
                />
                <span>Allow multiple selections (Multi-select)</span>
              </label>
            </div>
          )}

          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-foreground select-none">
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => setRequired(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-input accent-primary"
              />
              <span>Required field in forms</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving || isCreating}
              className="rounded-md border border-input px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isCreating}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs disabled:opacity-50"
            >
              {isSaving || isCreating ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : isEditMode ? (
                <>
                  <Save size={13} />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <Plus size={13} />
                  <span>Add Column</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomColumnModal;
