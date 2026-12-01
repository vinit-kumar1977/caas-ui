import React, { useEffect, useState, useRef } from 'react';
import { X } from 'lucide-react';

// headerActions: optional buttons (e.g. a settings icon) shown next to the close button
const Modal = ({ isOpen, onClose, title, subtitle, headerActions, children }) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  // 1. Latest state track karne ke liye Refs banaye
  const isOpenRef = useRef(isOpen);
  const onCloseRef = useRef(onClose);

  // 2. Har render par latest value ko Ref mein store karenge
  useEffect(() => {
    isOpenRef.current = isOpen;
    onCloseRef.current = onClose;
  }, [isOpen, onClose]);

  // 3. Component Unmount hone par modal close karne ke liye (Aapka purana fix)
  useEffect(() => {
    return () => {
      if (isOpenRef.current && typeof onCloseRef.current === 'function') {
        onCloseRef.current();
      }
    };
  }, []);

  
  useEffect(() => {
    if (!isOpen) return;

    window.history.pushState({ isDynamicModalOpen: true }, '');
    let entryConsumed = false;

    const handlePopState = () => {
      entryConsumed = true;
      if (onCloseRef.current) {
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);

      if (!entryConsumed && window.history.state && window.history.state.isDynamicModalOpen) {
        window.history.back();
      }
    };
  }, [isOpen]);

  // 5. Open/Close Animation ke liye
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      
      <div
        className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <div
        className={`relative bg-white w-full h-full flex flex-col transition-all duration-300 ease-in-out ${
          visible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-4'
        }`}
      >
        <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 shrink-0">
          <div>
            <h6 className="text-[12px] font-bold text-slate-800">{title}</h6>
            {subtitle && <p className="text-[10px] text-slate-500 mt-0" >{subtitle}</p>}
          </div>
          <div className="flex items-center gap-1">
            {headerActions}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all outline-none"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
      
    </div>
  );
};

export default Modal;

// import React, { useEffect, useState } from 'react';
// import { X } from 'lucide-react';
 
// const Modal = ({ isOpen, onClose, title, subtitle, children }) => {
//   const [shouldRender, setShouldRender] = useState(isOpen);
//   const [visible, setVisible] = useState(false);
 
//   useEffect(() => {
//     if (isOpen) {
//       setShouldRender(true);
//       requestAnimationFrame(() => {
//         requestAnimationFrame(() => {
//           setVisible(true);
//         });
//       });
//     } else {
//       setVisible(false);
//       const timer = setTimeout(() => {
//         setShouldRender(false);
//       }, 300);
//       return () => clearTimeout(timer);
//     }
//   }, [isOpen]);
 
//   if (!shouldRender) return null;
 
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center">
     
//       <div
//         className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
//           visible ? 'opacity-100' : 'opacity-0'
//         }`}
//         onClick={onClose}
//       />
 
//       <div
//         className={`relative bg-white w-full h-full flex flex-col transition-all duration-300 ease-in-out ${
//           visible
//             ? 'opacity-100 scale-100 translate-y-0'
//             : 'opacity-0 scale-95 translate-y-4'
//         }`}
//       >
//         <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100 shrink-0">
//           <div>
//             <h5 className="text-sm font-bold text-slate-800">{title}</h5>
//             {subtitle && <p className="text-sm text-slate-500 mt-0" style={{fontSize:'11px'}}>{subtitle}</p>}
//           </div>
//           <button
//             onClick={onClose}
//             className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all outline-none"
//           >
//             <X size={20} />
//           </button>
//         </div>
 
//         <div className="p-4 overflow-y-auto flex-1">
//           {children}
//         </div>
//       </div>
     
//     </div>
//   );
// };
 
// export default Modal;