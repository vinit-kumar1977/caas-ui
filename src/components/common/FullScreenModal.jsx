import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const FullScreenModal = ({ isOpen, onClose, title, subtitle, children }) => {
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
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center ${isOpen ? '' : 'pointer-events-none'}`}
      aria-hidden={!isOpen}
      {...(!isOpen ? { inert: '' } : {})}
    >
      
      <div 
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose} 
      />

      <div 
        className={`relative bg-white w-screen h-screen flex flex-col transition-all duration-300 ease-in-out pb-4 ${
          visible 
            ? 'opacity-100 scale-100 translate-y-0' 
            : 'opacity-0 scale-95 translate-y-4' 
        }`}
      >

        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 shrink-0">
          <div>
            <h6 className="text-[12px] font-bold text-slate-800">{title}</h6>
            {subtitle && <p className="text-[10px] text-slate-500 mt-0">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all outline-none"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {children}
        </div>
      </div>
      
    </div>
  );
};

export default FullScreenModal;