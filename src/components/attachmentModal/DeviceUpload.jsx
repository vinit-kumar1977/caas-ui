import { useRef, useState } from 'react';
import { useAttachments } from '../hooks/useAttachments';
import { Button } from "@/components/ui/button";
import { ArrowLeft, UploadCloud } from "lucide-react";

export default function DeviceUpload({ onBack }) {
  const fileInputRef = useRef(null);
  const { addAttachment, closeModal } = useAttachments();
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      addAttachment(file);
      closeModal();
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      addAttachment(file);
      closeModal();
    }
  };

  return (
    <div className="text-white">
      <button onClick={onBack} className="flex items-center gap-2 mb-4 text-sm text-gray-400 hover:text-white transition-colors">
        <ArrowLeft size={16} /> Back to upload files
      </button>
      
      <div 
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg transition-colors cursor-pointer ${
          isDragging ? "border-blue-500 bg-blue-500/10" : "border-gray-600 hover:border-gray-400"
        }`}
        onClick={() => fileInputRef.current.click()}
      >
        <UploadCloud size={48} className="text-gray-400 mb-4" />
        <p className="text-gray-300">Click to browse or drag and drop a file here</p>
        <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
      </div>
    </div>
  );
}