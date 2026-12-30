// import React, { useState, useEffect, useRef } from 'react';
// import { Filter, Check, RotateCcw } from 'lucide-react';

// const DynamicFilter = ({ 
//   filterOptions = [], 
//   activeFilters = {}, 
//   onApply 
// }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [localFilters, setLocalFilters] = useState({});
//   const dropdownRef = useRef(null);

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   useEffect(() => {
//     if (isOpen) {
//       setLocalFilters(activeFilters);
//     }
//   }, [isOpen, activeFilters]);

//   const handleCheckboxChange = (filterId, value) => {
//     setLocalFilters(prev => {
//       const currentValues = prev[filterId] || [];
//       if (currentValues.includes(value)) {
//         return { ...prev, [filterId]: currentValues.filter(v => v !== value) };
//       } else {
//         return { ...prev, [filterId]: [...currentValues, value] };
//       }
//     });
//   };

//   const handleReset = () => {
//     setLocalFilters({});
//     onApply({});
//     setIsOpen(false);
//   };

//   const handleApply = () => {
//     onApply(localFilters);
//     setIsOpen(false);
//   };

//   const activeCount = Object.keys(activeFilters).reduce((count, key) => count + (activeFilters[key]?.length || 0), 0);

//   return (
//     <div className="relative inline-block text-left" ref={dropdownRef}>
//       <button
//         onClick={() => setIsOpen(!isOpen)}
//         className={`flex items-center gap-2 border px-3 py-2 rounded-lg shadow-sm transition-all shrink-0 ${
//           activeCount > 0
//             ? 'bg-primary/10 border-primary/20 text-primary'
//             : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
//         }`}
//       >
//         <Filter size={16} />
//         {activeCount > 0 && (
//           <span className="flex items-center justify-center w-5 h-5 text-[11px] font-bold text-white bg-primary rounded-full shadow-sm">
//             {activeCount}
//           </span>
//         )}
//       </button>

//       {isOpen && (
//         <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 z-50 overflow-hidden origin-top-right animate-in fade-in zoom-in-95 duration-200">
          
//           <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100">
//             <h3 className="font-semibold text-slate-800 text-sm">Filters</h3>
//           </div>

//           <div className="max-h-[300px] overflow-y-auto px-5 py-4 space-y-5 custom-scrollbar">
//             {filterOptions.map((filter) => (
//               <div key={filter.id} className="space-y-2.5">
//                 <h4 className="text-[13px] font-medium text-slate-500 uppercase tracking-wider">{filter.label}</h4>
//                 <div className="space-y-2">
//                   {filter.type === 'checkbox' && filter.options.map((option) => (
//                     <label key={option.value} className="flex items-center cursor-pointer group">
//                       <div className="relative flex items-center justify-center w-4 h-4 mr-3 border rounded border-slate-300 group-hover:border-primary transition-colors">
//                         <input
//                           type="checkbox"
//                           className="peer sr-only"
//                           checked={localFilters[filter.id]?.includes(option.value) || false}
//                           onChange={() => handleCheckboxChange(filter.id, option.value)}
//                         />
//                         <div className="absolute inset-0 bg-primary opacity-0 peer-checked:opacity-100 rounded transition-opacity" />
//                         <Check size={12} strokeWidth={3} className="text-white relative z-10 opacity-0 peer-checked:opacity-100 transition-opacity" />
//                       </div>
//                       <span className="text-sm text-slate-700 group-hover:text-slate-900 transition-colors">{option.label}</span>
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             ))}
//           </div>

//           <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex gap-2">
//             <button 
//               onClick={handleReset}
//               className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors text-sm font-medium"
//             >
//               <RotateCcw size={14} /> Reset
//             </button>
//             <button 
//               onClick={handleApply}
//               className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium shadow-sm"
//             >
//               Apply
//             </button>
//           </div>

//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicFilter;

import React, { useState, useEffect, useRef } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import Checkbox from '@/components/common/Checkbox';

const DynamicFilter = ({ 
  filterOptions = [], 
  activeFilters = {}, 
  onApply 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState({});
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setLocalFilters(activeFilters);
    }
  }, [isOpen, activeFilters]);

  const handleCheckboxChange = (filterId, value) => {
    setLocalFilters(prev => {
      const currentValues = prev[filterId] || [];
      if (currentValues.includes(value)) {
        return { ...prev, [filterId]: currentValues.filter(v => v !== value) };
      } else {
        return { ...prev, [filterId]: [...currentValues, value] };
      }
    });
  };

  const handleReset = () => {
    setLocalFilters({});
    onApply({});
    setIsOpen(false);
  };

  const handleApply = () => {
    onApply(localFilters);
    setIsOpen(false);
  };

  const activeCount = Object.keys(activeFilters).reduce((count, key) => count + (activeFilters[key]?.length || 0), 0);

  return (
    <div className="relative inline-block text-left z-50" ref={dropdownRef}>
      
      {/* Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg shadow-sm transition-all text-sm shrink-0 ${
          activeCount > 0
            ? 'bg-primary/10 border-primary/20 text-primary'
            : 'bg-card border-border text-foreground hover:bg-accent'
        }`}
      >
        <Filter size={16} />
        {activeCount > 0 && (
          <span className="flex items-center justify-center w-5 h-5 text-[10px] font-bold text-primary-foreground bg-primary rounded-full shadow-sm">
            {activeCount}
          </span>
        )}
      </button>

      {/* Compact Dropdown Panel */}    
      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 bg-card rounded-xl shadow-lg border border-border overflow-hidden origin-top-right animate-in fade-in zoom-in-95 duration-200">
          
          <div className="px-4 py-2.5 border-b border-border bg-card">
            <h3 className="font-semibold text-foreground text-sm">Filters</h3>
          </div>

          <div className="max-h-[250px] overflow-y-auto px-4 py-3 space-y-4 custom-scrollbar bg-card">
            {filterOptions.map((filter) => (
              <div key={filter.id} className="space-y-2">
                <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  {filter.label}
                </h4>
                <div className="space-y-1.5">
                  {filter.type === 'checkbox' && filter.options.map((option) => (
                    
                    <Checkbox 
                      key={option.value}
                      label={option.label}
                      checked={localFilters[filter.id]?.includes(option.value) || false}
                      onChange={() => handleCheckboxChange(filter.id, option.value)}
                    />

                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className="p-3 border-t border-border bg-accent/30 flex gap-2">
            <button 
              onClick={handleReset}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 border border-border text-foreground bg-card rounded-md hover:bg-accent transition-colors text-xs font-medium"
            >
              <RotateCcw size={12} /> Reset
            </button>
            <button 
              onClick={handleApply}
              className="flex-1 px-3 py-1.5 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity text-xs font-medium shadow-sm"
            >
              Apply
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default DynamicFilter;