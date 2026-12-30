import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const PercentageConfigModal = ({ isOpen, onClose, initialData, onSave }) => {
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(100);
  const [step, setStep] = useState(10);

  useEffect(() => {
    if (isOpen) {
      setMin(initialData?.min ?? 0);
      setMax(initialData?.max ?? 100);
      setStep(initialData?.step ?? 10);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({ 
      min: Number(min), 
      max: Number(max), 
      step: Number(step) 
    });
  };

  const previewOptions = [];
  if (step > 0 && max >= min) {
    for (let i = Number(min); i <= Number(max); i += Number(step)) {
      previewOptions.push(`${i}%`);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 transition-opacity">
      
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm flex flex-col overflow-hidden transform transition-all scale-100">
        
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Percentage Dropdown</h3>
            <p className="text-xs text-slate-500 mt-0.5">Set range and gap for options</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-full transition-colors outline-none"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Min (%)</label>
              <input 
                type="number" 
                value={min} 
                onChange={e => setMin(e.target.value)} 
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Max (%)</label>
              <input 
                type="number" 
                value={max} 
                onChange={e => setMax(e.target.value)} 
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Gap</label>
              <input 
                type="number" 
                value={step} 
                onChange={e => setStep(e.target.value)} 
                className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Dropdown Preview</label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded-md max-h-32 overflow-y-auto">
              {previewOptions.length > 0 ? (
                previewOptions.map((opt, idx) => (
                  <span key={idx} className="bg-white border border-slate-300 px-2 py-0.5 rounded text-xs text-slate-600 font-medium">
                    {opt}
                  </span>
                ))
              ) : (
                <span className="text-xs text-red-500">Invalid values</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 px-4 py-3 border-t bg-slate-50">
          <button 
            onClick={onClose} 
            className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-md text-xs font-semibold hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            className="px-3 py-1.5 bg-primary text-white rounded-md text-xs font-semibold hover:bg-primary/90 transition-colors"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  );
};

export default PercentageConfigModal;