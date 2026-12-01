 
import { createContext, useState, useContext } from 'react';
 
const CommonContext = createContext();
 
export const CommonProvider = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
 
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);
  const [updateId, setUpdateId] = useState(null);
 
 
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: null,
    data: null,
  });
 
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleMobile = () => setIsMobileOpen((prev) => !prev);
 
  const openModal = (type, data = null) => {
    setModalState({
      isOpen: true,
      type: type,
      data: data,
    });
  };
 
  const closeModal = () => {
    setModalState({
      isOpen: false,
      type: null,
      data: null,
    });
    setUpdateId(null);
  };
 
  const values = {
    isSidebarOpen,
    toggleSidebar,
    isMobileOpen,
    toggleMobile,
    breadcrumbs,
    setBreadcrumbs,
    modalState,
    openModal,
    closeModal,
    isGlobalLoading,        
    setIsGlobalLoading,
    updateId,      
    setUpdateId,
  };
 
  return (
    <CommonContext.Provider value={values}>
      {children}
    </CommonContext.Provider>
  );
};
 
export const useCommon = () => useContext(CommonContext);
