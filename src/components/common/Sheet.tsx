import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const Sheet = ({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  children, 
  side = "right", 
  width = "max-w-md" 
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

  const panelBaseClasses = `fixed top-0 bottom-0 bg-white shadow-2xl flex flex-col w-full ${width} transition-transform duration-300 ease-in-out`;
  
  const sideClasses = side === 'left' 
    ? `left-0 ${visible ? 'translate-x-0' : '-translate-x-full'}` 
    : `right-0 ${visible ? 'translate-x-0' : 'translate-x-full'}`; 

  return (
    <div className="fixed inset-0 z-50">
      
      <div 
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose} 
      />
      
      <div className={`${panelBaseClasses} ${sideClasses}`}>
        
        <div className="flex items-center justify-between p-2 border-b border-slate-100">
          <div>
            <h6 className="text-[12px] pl-1 font-bold text-slate-800">{title}</h6>
            {subtitle && <p className="text-[12px] pl-1 text-slate-500 mt-0">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors outline-none"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-2 overflow-y-auto">
          {children}
        </div>
        
      </div>
    </div>
  );
};

export default Sheet;