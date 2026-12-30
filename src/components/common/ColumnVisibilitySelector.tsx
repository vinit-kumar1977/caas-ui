import React, { useState } from 'react';
import { Columns3, Lock, RotateCcw, Search, Plus, Pencil } from 'lucide-react';
import AddCustomColumnModal from './AddCustomColumnModal';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

// 4-dots grip icon (2x2 square pattern)
const FourDotsGrip = ({ className = '' }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="currentColor"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <circle cx="5" cy="5" r="1.6" />
    <circle cx="11" cy="5" r="1.6" />
    <circle cx="5" cy="11" r="1.6" />
    <circle cx="11" cy="11" r="1.6" />
  </svg>
);

const ColumnVisibilitySelector = ({
  allColumns = [],
  toggleColumn,
  moveColumn,
  resetToDefault,
  formKey,
  selectAll,
  deselectAll,
  customFields = [],
  fieldActiveStatus: propFieldActiveStatus,
  toggleFieldStatus: propToggleFieldStatus,
}) => {
  const [search, setSearch] = useState('');
  const [draggedId, setDraggedId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [dropTargetId, setDropTargetId] = useState(null);
  const [editingField, setEditingField] = useState(null);

  // Tracks active/inactive status for custom fields (defaults to active/green)
  const [internalFieldActiveStatus, setInternalFieldActiveStatus] = useState(() => {
    if (!formKey) return {};
    try {
      const saved = localStorage.getItem(`custom_fields_status_${formKey}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const fieldActiveStatus = propFieldActiveStatus ?? internalFieldActiveStatus;
  const toggleFieldStatus = propToggleFieldStatus ?? ((key) => {
    setInternalFieldActiveStatus((prev) => {
      const current =
        prev[key] !== undefined
          ? prev[key]
          : (() => {
              const f = customFields.find((item) => item.key === key);
              return f?.isActive !== false;
            })();
      const nextStatus = !current;
      const next = { ...prev, [key]: nextStatus };
      if (formKey) {
        try {
          localStorage.setItem(`custom_fields_status_${formKey}`, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  });
  const visibleCount = allColumns.filter((c) => c.isVisible && !c.isDeactivated).length;
  const totalCount = allColumns.length;
  const isSearchActive = Boolean(search.trim());

  const filtered = isSearchActive
    ? allColumns.filter((c) =>
        c.label.toLowerCase().includes(search.trim().toLowerCase())
      )
    : allColumns;

  const handleDragStart = (e, colId) => {
    if (isSearchActive) return;
    setDraggedId(colId);
    e.dataTransfer.setData('text/plain', colId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, targetId, isLocked) => {
    if (isSearchActive || isLocked || !draggedId || draggedId === targetId) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dropTargetId !== targetId) {
      setDropTargetId(targetId);
    }
  };

  const handleDragLeave = (e, targetId) => {
    e.preventDefault();
    // Only reset dropTargetId when leaving the current list item
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (dropTargetId === targetId) {
        setDropTargetId(null);
      }
    }
  };

  const handleDrop = (e, targetId, isLocked) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSearchActive && !isLocked && draggedId && targetId && draggedId !== targetId) {
      moveColumn?.(draggedId, targetId);
    }
    setDraggedId(null);
    setDropTargetId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDropTargetId(null);
  };

  // Handle clicking edit on a custom column
  const handleEditCustomColumn = (col) => {
    // Find the full field definition from customFields
    // The column id for custom columns is typically "cf_<key>"
    const fieldKey = col.id;
    const field = customFields.find((f) => f.key === fieldKey);
    if (field) {
      setEditingField(field);
    } else {
      // Fallback: construct a minimal field object from column info
      setEditingField({
        key: fieldKey,
        label: col.label,
        type: 'text',
      });
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingField(null);
  };

  return (
    <>
      <Popover>
      <PopoverTrigger
        className="inline-flex shrink-0 items-center gap-1.5 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        title="Choose visible columns and drag dots to reorder"
      >
        <Columns3 size={13} className="text-slate-500" />
        {/* <span>Columns</span>
        <span className="ml-0.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold leading-none text-slate-500">
          {visibleCount}/{totalCount}
        </span> */}
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={6}
        className="w-64 p-0 overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-xs font-semibold text-foreground">Columns</span>
          <div className="flex items-center gap-1">
            <button
              onClick={selectAll}
              title="Show all columns"
              className="rounded px-1.5 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              All
            </button>
            <span className="text-muted-foreground/40 text-xs">|</span>
            <button
              onClick={deselectAll}
              title="Hide optional columns"
              className="rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              None
            </button>
            <span className="text-muted-foreground/40 text-xs">|</span>
            <button
              onClick={resetToDefault}
              title="Reset columns order and visibility to default"
              className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              <RotateCcw size={10} />
              Reset
            </button>
          </div>
        </div>

        <div className="relative border-b border-border px-3 py-1.5">
          <Search
            size={11}
            className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search columns..."
            className="w-full rounded border border-input bg-transparent py-1 pl-5 pr-2 text-xs outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring/30"
          />
        </div>

        {isSearchActive ? (
          <div className="bg-muted/40 px-3 py-1 text-[10px] text-muted-foreground border-b border-border">
            Clear search to reorder columns
          </div>
        ) : (
          <div className="bg-muted/20 px-3 py-0.5 text-[9.5px] text-muted-foreground/80 border-b border-border flex items-center justify-between">
            <span>Drag 4 dots to reorder</span>
            <span className="text-[9px] text-muted-foreground/50">Locked stay top</span>
          </div>
        )}

        <ul className="max-h-64 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <li className="px-3 py-3 text-center text-xs text-muted-foreground">
              No columns match
            </li>
          ) : (
            filtered.map((col) => {
              const isLocked = col.isLocked;
              const fieldKey = col.id;
              const isDeactivated = col.isCustom && (
                col.isDeactivated !== undefined
                  ? col.isDeactivated
                  : fieldActiveStatus[fieldKey] === false
              );
              const isDragging = draggedId === col.id;
              const isDropTarget = dropTargetId === col.id;
              const canDrag = !isLocked && !isDeactivated && !isSearchActive;
              const isCheckboxDisabled = isLocked || isDeactivated;
              const isChecked = isDeactivated ? false : col.isVisible;

              return (
                <li
                  key={col.id}
                  draggable={canDrag}
                  onDragStart={(e) => handleDragStart(e, col.id)}
                  onDragOver={(e) => handleDragOver(e, col.id, isLocked)}
                  onDragLeave={(e) => handleDragLeave(e, col.id)}
                  onDrop={(e) => handleDrop(e, col.id, isLocked)}
                  onDragEnd={handleDragEnd}
                  className={`relative select-none transition-all ${
                    isDragging ? 'opacity-35 bg-muted/60' : ''
                  } ${isDropTarget ? 'bg-indigo-50/60' : ''}`}
                >
                  {/* Drop indicator line - zero height shift */}
                  {isDropTarget && (
                    <div className="absolute inset-x-0 -top-[2px] h-[3px] bg-indigo-600 rounded-full z-20 shadow-sm pointer-events-none" />
                  )}

                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 text-xs transition-colors ${
                      isDeactivated
                        ? 'opacity-50 bg-slate-100/50'
                        : isLocked
                        ? 'opacity-60 bg-slate-50/50'
                        : 'hover:bg-muted/50'
                    } ${draggedId ? 'pointer-events-none' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isCheckboxDisabled}
                      onChange={() => !isCheckboxDisabled && toggleColumn(col.id)}
                      className="h-3.5 w-3.5 rounded border-input accent-primary disabled:cursor-not-allowed shrink-0 cursor-pointer pointer-events-auto"
                    />

                    <span
                      onClick={() => !isCheckboxDisabled && toggleColumn(col.id)}
                      className={`flex-1 truncate text-foreground cursor-pointer pointer-events-auto ${
                        isCheckboxDisabled ? 'cursor-not-allowed text-muted-foreground' : ''
                      }`}
                    >
                      {col.label}
                    </span>

                    <span className="flex shrink-0 items-center gap-1.5 pointer-events-auto">
                      {isLocked && <Lock size={10} className="text-muted-foreground" />}
                      {col.isCustom && (() => {
                        const fieldKey = col.id;
                        const field = customFields.find((f) => f.key === fieldKey);
                        const isActive =
                          fieldActiveStatus[fieldKey] !== undefined
                            ? fieldActiveStatus[fieldKey]
                            : field?.isActive !== false;
                        return (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFieldStatus(fieldKey);
                              }}
                              title={
                                isActive
                                  ? 'Active (Click to deactivate)'
                                  : 'Deactive (Click to activate)'
                              }
                              className="p-1 rounded-full hover:bg-slate-200/60 transition-colors cursor-pointer flex items-center justify-center"
                            >
                              <span
                                className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
                                  isActive
                                    ? 'bg-emerald-500 ring-2 ring-emerald-200 shadow-sm'
                                    : 'bg-rose-500 ring-2 ring-rose-200 shadow-sm'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditCustomColumn(col);
                              }}
                              title="Edit custom column"
                              className="p-0.5 rounded text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                            >
                              <Pencil size={10} />
                            </button>
                          </>
                        );
                      })()}

                      {!isLocked && (
                        <span
                          className={`p-1 -mr-1 rounded transition-colors ${
                            isSearchActive
                              ? 'opacity-25 cursor-not-allowed text-slate-300'
                              : 'cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-800 hover:bg-slate-200/70'
                          }`}
                          title={
                            isDeactivated
                              ? 'Column is deactivated'
                              : isSearchActive
                              ? 'Clear search to reorder'
                              : 'Drag 4 dots to reorder'
                          }
                        >
                          <FourDotsGrip />
                        </span>
                      )}
                    </span>
                  </div>
                </li>
              );
            })
          )}
        </ul>

        <div className="border-t border-border px-3 py-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{visibleCount} of {totalCount} columns visible</span>
          {formKey && (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              <Plus size={12} />
              <span>Add Column</span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
      <AddCustomColumnModal
        isOpen={isAddModalOpen || Boolean(editingField)}
        onClose={handleCloseModal}
        formKey={formKey}
        editField={editingField}
      />
    </>
  );
};

export default ColumnVisibilitySelector;
