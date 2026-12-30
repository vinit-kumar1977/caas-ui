import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const FloatingPanel = ({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  children, 
  width = "sm:max-w-md",
  position = "right"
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
  
  const positionClasses = position === 'right' 
    ? `sm:right-4 ${visible ? 'translate-y-0 sm:translate-x-0 opacity-100' : 'translate-y-[110%] sm:translate-y-0 sm:translate-x-[110%] opacity-0'}`
    : `sm:left-4 ${visible ? 'translate-y-0 sm:translate-x-0 opacity-100' : 'translate-y-[110%] sm:translate-y-0 sm:-translate-x-[110%] opacity-0'}`;

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden">
      
      <div 
        className={`absolute inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <div 
        className={`absolute bottom-0 sm:top-4 sm:bottom-4 w-full ${width} bg-white/95 backdrop-blur-md sm:border sm:border-white/20 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ease-out ${positionClasses}`}
        style={{
          boxShadow: '0 -10px 40px -10px rgba(0, 0, 0, 0.2), 0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
      >
        
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full"></div>
        </div>

        <div className="flex items-center justify-between p-5 border-b border-slate-100/60 bg-white/50 sm:rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-all outline-none shadow-sm border border-transparent hover:border-slate-200"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 p-5 overflow-y-auto bg-white sm:rounded-b-2xl">
          {children}
        </div>
        
      </div>
    </div>
  );
};

export default FloatingPanel;