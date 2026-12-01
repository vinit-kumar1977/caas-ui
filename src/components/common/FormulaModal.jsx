import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCcw, Check, Info, Loader2, Calculator, CalendarRange, MousePointer2 } from 'lucide-react';
import { useFetchModule } from '@/hooks/api';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const displayNamesToKeys = (expression, fields) => {
  const byName = new Map();
  fields.forEach((f) => {
    const key = f.key || f.name;
    [f.displayName, f.name].forEach((label) => {
      const norm = (label || '').trim().replace(/\s+/g, ' ').toLowerCase();
      if (norm && key && !byName.has(norm)) byName.set(norm, key);
    });
  });
  if (!byName.size) return expression;
  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(
    `(?<![A-Za-z0-9_.])(${names.map((n) => escapeRegExp(n).replace(/ /g, '\\s+')).join('|')})(?![A-Za-z0-9_])`,
    'gi'
  );
  return expression.replace(pattern, (match) => byName.get(match.trim().replace(/\s+/g, ' ').toLowerCase()) || match);
};

const FormulaModal = ({ 
  isOpen, 
  onClose, 
  initialData, 
  formId, 
  onSave,
  isReadOnly = false
}) => {
  const [formulaType, setFormulaType] = useState('expression');
  const [expression, setExpression] = useState('');
  const [dateField, setDateField] = useState('');
  const [durationField, setDurationField] = useState('');
  const [durationUnit, setDurationUnit] = useState('days');

  const [isValid, setIsValid] = useState(false);
  const [formulaError, setFormulaError] = useState('');

  const inputRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  const { data: fetchResponse, isLoading } = useFetchModule(
    'fields', 
    null, 
    { formId: formId, limit: 100 }, 
    { enabled: isOpen && !!formId && !isReadOnly } 
  );

  const fetchedFields = fetchResponse?.data?.fields || [];

  const handleReset = () => {
    setExpression('');
    setDateField('');
    setDurationField('');
    setDurationUnit('days');
    setFormulaError('');
  };

  useEffect(() => {
    if (initialData) {
      setFormulaType(initialData.type || 'expression');
      setExpression(initialData.expression || '');
      setDateField(initialData.dateField || '');
      setDurationField(initialData.durationField || '');
      setDurationUnit(initialData.durationUnit || 'days');
    } else {
      handleReset();
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setTimeout(() => setVisible(true), 10);
    } else {
      setVisible(false);
      setTimeout(() => setShouldRender(false), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    if (formulaType === 'expression') {
      if (!expression.trim()) {
        setIsValid(false);
        setFormulaError('');
        return;
      }
      const text = expression.trim();
      const bad = [...new Set(text.replace(/[a-zA-Z0-9_.\s+\-*/%^(),<>!=?:&|]/g, '').split(''))];
      let depth = 0;
      let balanced = true;
      for (const ch of text) {
        if (ch === '(') depth += 1;
        else if (ch === ')' && --depth < 0) balanced = false;
      }
      if (depth !== 0) balanced = false;

      let error = '';
      if (bad.length) error = `Unsupported character(s): ${bad.join(' ')}`;
      else if (/(?<![=!<>])=(?!=)/.test(text)) error = 'Use "==" to compare values; a single "=" is not allowed.';
      else if (!balanced) error = 'Parentheses are not balanced.';
      else if (!/[a-zA-Z_]/.test(text)) error = 'Formula must reference at least one field.';
      else if (text.length > 500) error = 'Formula must not exceed 500 characters.';

      setIsValid(!error);
      setFormulaError(error);
    } else if (formulaType === 'dateAdd') {
      setIsValid(!!(dateField && durationField && durationUnit));
    }
  }, [expression, formulaType, dateField, durationField, durationUnit]);

  if (!shouldRender) return null;

  const numericFields = fetchedFields.filter(f => ['number', 'currency', 'percentage', 'counter', 'rating', 'duration'].includes(f.fieldType));
  const dateFields = fetchedFields.filter(f => ['date', 'datetime'].includes(f.fieldType));
  const durationFields = fetchedFields.filter(f => ['duration', 'number'].includes(f.fieldType));

  const handleInsert = (textToInsert) => {
    if (isReadOnly) return;
    const input = inputRef.current;
    if (!input) return;

    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value || "";
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const newValue = before + textToInsert + after;
    setExpression(newValue);

    setTimeout(() => {
      input.selectionStart = input.selectionEnd = start + textToInsert.length;
      input.focus();
    }, 0);
  };

  const handleSaveFormula = () => {
    if (formulaType === 'expression' && !isValid) return;
    
    const payload = formulaType === 'expression'
      ? { type: 'expression', expression: displayNamesToKeys(expression.trim(), fetchedFields) } 
      : { type: 'dateAdd', dateField, durationField, durationUnit };
    onSave(payload);
  };

  const mathOperators = ["+", "-", "*", "/", "(", ")", "%"];
  const colors = ["bg-blue-500", "bg-purple-500", "bg-orange-500", "bg-emerald-500", "bg-pink-500", "bg-indigo-500"];

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6">
      <div 
        className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`} 
        onClick={onClose}
      />

      <div className={`relative bg-white w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${visible ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
        
        <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
              <Calculator size={18} />
            </div>
            <h2 className="text-base font-bold text-slate-800">
              {isReadOnly ? 'View Formula' : 'Formula Builder'}
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 p-2 rounded-full transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
          
          <div className="space-y-2">
            <div className="flex p-1 bg-slate-100/80 rounded-xl pointer-events-none">
              <button 
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${formulaType === 'expression' ? 'bg-white shadow-sm text-primary' : 'text-slate-500'}`}
              >
                <Calculator size={14} /> Math Expression
              </button>
              <button 
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${formulaType === 'dateAdd' ? 'bg-white shadow-sm text-primary' : 'text-slate-500'}`}
              >
                <CalendarRange size={14} /> Date Addition
              </button>
            </div>
          </div>

          {!formId && !isReadOnly && (
             <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
               <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
               <p className="text-sm text-amber-800 leading-relaxed">Please select a <b>Form</b> from the main screen first to load available fields for calculation.</p>
             </div>
          )}

          {formulaType === 'expression' && (
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
              
              {!isReadOnly && formId && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Select Operands</span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1"><MousePointer2 size={10}/> Click to insert</span>
                  </div>
                  
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    {isLoading ? (
                      <div className="flex flex-col items-center justify-center gap-2 p-6 text-slate-400">
                        <Loader2 size={24} className="animate-spin text-primary" />
                        <span className="text-xs">Loading numeric fields...</span>
                      </div>
                    ) : numericFields.length === 0 ? (
                      <div className="text-xs text-slate-400 p-4 text-center">
                        No numeric fields found in this form.
                      </div>
                    ) : (
                      <div className="max-h-[140px] overflow-y-auto flex flex-wrap gap-2 pr-1 scrollbar-thin scrollbar-thumb-slate-300">
                        {numericFields.map((f, i) => {
                          const fieldKey = f.key || f.name; 
                          const colorClass = colors[i % colors.length];
                          return (
                            <button 
                              key={f.id || fieldKey} 
                              onClick={() => handleInsert(fieldKey)}
                              title={`Insert ${fieldKey}`}
                              className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-white border border-slate-200 shadow-sm rounded-lg hover:border-primary hover:shadow-md transition-all group"
                            >
                              <span className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center text-white ${colorClass}`}>
                                {String.fromCharCode(65 + (i % 26))}
                              </span>
                              <span className="text-xs font-medium text-slate-700 group-hover:text-primary transition-colors">{f.displayName || f.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-200 flex-wrap">
                      {mathOperators.map(op => (
                        <button 
                          type="button" 
                          key={op} 
                          onClick={() => handleInsert(op)} 
                          className="w-8 h-8 flex items-center justify-center text-sm font-bold text-slate-600 bg-white border border-slate-200 shadow-sm rounded-lg hover:border-primary hover:text-primary hover:shadow-md transition-all"
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Expression</span>
                <div className={`flex items-start border rounded-xl overflow-hidden transition-all bg-white shadow-sm focus-within:ring-4 ${isReadOnly ? 'border-slate-200 bg-slate-50' : (!expression ? 'border-slate-300 focus-within:ring-primary/10 focus-within:border-primary' : isValid ? 'border-emerald-400 focus-within:ring-emerald-400/20' : 'border-red-400 focus-within:ring-red-400/20')}`}>
                  <div className={`px-3 py-3.5 font-serif italic text-xl border-r flex-shrink-0 h-full ${isReadOnly ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-slate-50 text-primary border-slate-200'}`}>ƒ</div>
                  <textarea 
                    ref={inputRef} 
                    value={expression} 
                    onChange={(e) => setExpression(e.target.value)} 
                    placeholder="e.g. quantity * unitPrice - discount   |   round(price * 18%, 2)   |   max(a, b)"
                    disabled={isReadOnly}
                    className={`flex-1 w-full min-h-[90px] p-3 text-sm font-mono outline-none resize-none ${isReadOnly ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : 'text-slate-800 bg-white'}`} 
                  />
                </div>
                
                {!isReadOnly && expression && isValid && (
                  <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
                    <Check size={12} /> Formula is ready to be saved
                  </p>
                )}
                {!isReadOnly && expression && isValid && displayNamesToKeys(expression.trim(), fetchedFields) !== expression.trim() && (
                  <p className="text-[10px] text-slate-500 font-mono mt-1 break-all">
                    Will be saved as: {displayNamesToKeys(expression.trim(), fetchedFields)}
                  </p>
                )}
                {!isReadOnly && expression && !isValid && (
                  <p className="text-[10px] text-red-500 font-medium flex items-center gap-1 mt-1">
                    <X size={12} /> {formulaError}
                  </p>
                )}
              </div>
            </div>
          )}

          {formulaType === 'dateAdd' && (
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 tracking-wider uppercase block">Source Date Field</label>
                  {isReadOnly ? (
                     <div className="w-full text-sm font-medium border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-100 text-slate-500 cursor-not-allowed">
                       {dateField || '-'}
                     </div>
                  ) : (
                    <select 
                      value={dateField} 
                      onChange={(e) => setDateField(e.target.value)} 
                      className="w-full text-sm font-medium border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white text-slate-800 shadow-sm transition-all"
                    >
                      <option value="" className="text-slate-400">Select Date field...</option>
                      {dateFields.map(f => <option key={f.id || f.key} value={f.key || f.name}>{f.displayName || f.name} ({f.key || f.name})</option>)}
                    </select>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 tracking-wider uppercase block">Duration Field</label>
                    {isReadOnly ? (
                       <div className="w-full text-sm font-medium border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-100 text-slate-500 cursor-not-allowed">
                         {durationField || '-'}
                       </div>
                    ) : (
                      <select 
                        value={durationField} 
                        onChange={(e) => setDurationField(e.target.value)} 
                        className="w-full text-sm font-medium border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white text-slate-800 shadow-sm transition-all"
                      >
                        <option value="">Select duration...</option>
                        {durationFields.map(f => <option key={f.id || f.key} value={f.key || f.name}>{f.displayName || f.name}</option>)}
                      </select>
                    )}
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 tracking-wider uppercase block">Time Unit</label>
                    {isReadOnly ? (
                       <div className="w-full text-sm font-medium border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-100 text-slate-500 cursor-not-allowed capitalize">
                         {durationUnit || '-'}
                       </div>
                    ) : (
                      <select 
                        value={durationUnit} 
                        onChange={(e) => setDurationUnit(e.target.value)} 
                        className="w-full text-sm font-medium border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary bg-white text-slate-800 shadow-sm transition-all"
                      >
                        <option value="days">Days</option>
                        <option value="months">Months</option>
                        <option value="years">Years</option>
                      </select>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 p-6 border-t border-slate-100 bg-slate-50/80">
          {isReadOnly ? (
             <button 
               type="button" 
               onClick={onClose} 
               className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-sm py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
             >
               Close
             </button>
          ) : (
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={handleReset} 
                className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <RotateCcw size={16} /> Reset
              </button>
              <button 
                type="button"
                disabled={!isValid || !formId}
                onClick={handleSaveFormula} 
                className="flex-1 bg-primary hover:bg-primary/90 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Check size={16} /> Save Formula
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default FormulaModal;