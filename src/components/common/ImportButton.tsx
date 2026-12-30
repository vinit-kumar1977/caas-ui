import React, { useState } from "react";
import { CgImport } from "react-icons/cg";
// import BulkImportModal from "@/components/common/BulkImportModal";

const ImportButton = ({ disabled = false, className = "", ...importProps }) => {
  const [isOpen, setIsOpen] = useState(false);
  if (disabled) return null;

  return (
    <>
      <button
        type="button"
        title="Import from Excel"
        onClick={() => setIsOpen(true)}
        className={`bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-2 py-1 rounded shadow-sm transition-all shrink-0 ${className}`}
      >
        <CgImport size={14} />
      </button>
      {/* <BulkImportModal isOpen={isOpen} onClose={() => setIsOpen(false)} {...importProps} /> */}
    </>
  );
};

export default ImportButton;
