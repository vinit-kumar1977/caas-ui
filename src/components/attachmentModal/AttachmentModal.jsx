import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Monitor, Folder, Link2, Camera, FileIcon, X } from "lucide-react";

import { useAttachments } from '@/components/attachmentModal/useAttachments';
import CameraCapture from './CameraCapture';
import LinkAttachment from './LinkAttachment';
import LibraryPicker from './LibraryPicker';

export default function AttachmentModal() {
  const { isOpen, closeModal, attachments, addAttachment, removeAttachment, submitAttachments, isUploading } = useAttachments();
  const [currentView, setCurrentView] = useState('menu');
  const fileInputRef = useRef(null);

  const handleDeviceUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      addAttachment(file);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'camera': return <CameraCapture onBack={() => setCurrentView('menu')} />;
      case 'link': return <LinkAttachment onBack={() => setCurrentView('menu')} />;
      case 'library': return <LibraryPicker onBack={() => setCurrentView('menu')} />;
      default:
        return (
          <>
            <div className="flex flex-col items-center justify-center py-7 px-4 mt-3 border border-dashed border-slate-300 bg-slate-50 rounded-xl transition-all">
              <p className="mb-4 text-[13px] text-slate-600">Drag and drop files here or upload from</p>

              <div className="flex gap-7">
                <div 
                  className="flex flex-col items-center gap-1.5 cursor-pointer group" 
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="p-2.5 bg-slate-200 rounded-full group-hover:bg-slate-300 transition-colors">
                    <Monitor size={18} className="text-slate-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-800">My Device</span>
                  <input type="file" className="hidden" ref={fileInputRef} onChange={handleDeviceUpload} />
                </div>

                <div 
                  className="flex flex-col items-center gap-1.5 cursor-pointer group" 
                  onClick={() => setCurrentView('library')}
                >
                  <div className="p-2.5 bg-slate-200 rounded-full group-hover:bg-slate-300 transition-colors">
                    <Folder size={18} className="text-slate-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-800">Library</span>
                </div>

                <div 
                  className="flex flex-col items-center gap-1.5 cursor-pointer group" 
                  onClick={() => setCurrentView('link')}
                >
                  <div className="p-2.5 bg-slate-200 rounded-full group-hover:bg-slate-300 transition-colors">
                    <Link2 size={18} className="text-slate-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-800">Link</span>
                </div>

                <div 
                  className="flex flex-col items-center gap-1.5 cursor-pointer group" 
                  onClick={() => setCurrentView('camera')}
                >
                  <div className="p-2.5 bg-slate-200 rounded-full group-hover:bg-slate-300 transition-colors">
                    <Camera size={18} className="text-slate-700" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 group-hover:text-slate-800">Camera</span>
                </div>
              </div>
            </div>

            {attachments.length > 0 && (
              <div className="mt-3 flex flex-col gap-1.5 max-h-[140px] overflow-y-auto custom-scrollbar pr-1">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-2 bg-white border border-slate-200 shadow-sm rounded-lg w-full group hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer"
                      onClick={() => {
                        if (att.file) {
                          const url = URL.createObjectURL(att.file);
                          window.open(url, '_blank');
                        } else if (att.type === 'link') {
                          window.open(att.url || att.name, '_blank');
                        }
                      }}
                    >
                      <div className="w-8 h-8 bg-slate-100 border border-slate-200 rounded-md flex items-center justify-center shrink-0 overflow-hidden">
                        {att.preview ? (
                          <img src={att.preview} alt={att.name} className="w-full h-full object-cover" />
                        ) : (
                          <FileIcon size={16} className="text-slate-400" />
                        )}
                      </div>

                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[12px] font-medium text-slate-800 truncate" title={att.name}>
                          {att.name}
                        </span>
                        <span className="text-[10px] text-slate-500 truncate">
                          {att.size > 0 ? `${(att.size / 1024).toFixed(0)} KB` : (att.type || 'Document')}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeAttachment(att.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-200 rounded transition-colors ml-1.5 shrink-0"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2.5 mt-4">
              
              <Button
                onClick={submitAttachments}
                disabled={isUploading || attachments.length === 0}
                className="h-9 px-4 text-xs bg-slate-900 text-white hover:bg-slate-800 font-medium shadow-sm"
              >
                {isUploading ? 'Uploading...' : `Upload (${attachments.length})`}
              </Button>
            </div>
          </>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        closeModal();
        setTimeout(() => setCurrentView('menu'), 200);
      }
    }}>
      <DialogContent className="sm:max-w-[480px] bg-white text-slate-800 border-slate-200 p-5 shadow-xl rounded-2xl [&>button]:text-slate-400 [&>button:hover]:bg-slate-100 [&>button:hover]:text-slate-800 focus:[&>button]:ring-0">
        <DialogHeader className="p-0 space-y-0">
          <DialogTitle className="text-[15px] font-medium tracking-wide text-slate-900">
            {currentView === 'camera' ? 'Camera' : 'Upload'}
          </DialogTitle>
        </DialogHeader>
        {renderView()}
      </DialogContent>
    </Dialog>
  );
}