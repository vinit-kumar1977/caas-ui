import React, { useEffect, useState } from 'react';
import { X, ShieldCheck } from 'lucide-react'; 

const ImmersiveSplitView = ({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  children 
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
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden">
      
      <div 
        className={`absolute inset-0 bg-white transition-opacity duration-500 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="relative w-full h-full flex flex-col lg:flex-row">
        
        <div 
          className={`relative w-full lg:w-5/12 bg-slate-900 text-white p-10 lg:p-16 flex flex-col justify-between transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visible ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -top-[20%] -left-[10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
            <div className="absolute top-[60%] -right-[20%] w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 flex flex-col gap-6 max-w-md mt-10">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10">
              <ShieldCheck size={28} className="text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight mb-3">
                {title}
              </h1>
              {subtitle && (
                <p className="text-lg text-slate-300 leading-relaxed font-light">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="relative z-10 text-sm text-slate-500">
            Press <kbd className="px-2 py-1 bg-white/10 rounded-md font-sans text-slate-300">Esc</kbd> to cancel
          </div>
        </div>

        <div 
          className={`relative w-full lg:w-7/12 bg-white flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visible ? 'translate-x-0 opacity-100' : 'translate-x-32 opacity-0'
          }`}
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 lg:top-8 lg:right-8 p-3 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-full transition-all outline-none"
          >
            <X size={24} />
          </button>

          <div className="flex-1 overflow-y-auto px-6 py-20 lg:px-24">
            <div className="max-w-xl mx-auto">
              <div className="mb-8 hidden lg:block">
                <h2 className="text-2xl font-semibold text-slate-800">Role Details</h2>
                <div className="h-1 w-10 bg-blue-600 rounded mt-3"></div>
              </div>
              
              {children}
              
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ImmersiveSplitView;