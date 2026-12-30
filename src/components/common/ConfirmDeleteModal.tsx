import React, { useEffect, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemName = "",
  isPending = false
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    // Outer container (fixed over screen)
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

      {/* Background Overlay */}
      <div
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${visible ? 'opacity-100' : 'opacity-0'
          }`}
        onClick={onClose}
      />

      <div
        className={`relative bg-white w-full max-w-md rounded-lg shadow-2xl flex flex-col transition-all duration-300 ease-in-out ${visible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-4'
          }`}
      >
        {/* Header (Confirm Deletion & Close Icon) */}
        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 shrink-0">
          <h6 className="text-[13px] font-bold text-slate-800">{title}</h6>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 border hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all outline-none"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex flex-col items-center justify-center p-2">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-2">
            <AlertTriangle className="text-red-600 w-6 h-6" />
          </div>

          <p className="text-center text-slate-700 mb-1 text-[13px] font-semibold">
            Are you sure you want to delete <span className="font-bold text-slate-900">"{itemName}"</span>?
          </p>
          <p className="text-center text-[12px] text-slate-500 mb-2">
            This action cannot be undone. All data associated with this item will be permanently removed.
          </p>

          {/* Action Buttons */}
          <div className="flex gap-2 w-full justify-end border-t border-slate-100 pt-2 mt-1">
            <button
              onClick={onClose}
              disabled={isPending}
              className="px-2 py-0 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors font-medium text-[12px]"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isPending}
              className="px-2 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 transition-colors font-medium text-[12px] shadow-sm"
            >
              {isPending ? (
                "Deleting..."
              ) : (
                <>
                  <Trash2 size={13} /> Yes, Delete
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;