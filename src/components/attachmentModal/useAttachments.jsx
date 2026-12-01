import React, { createContext, useContext, useState } from 'react';

const AttachmentContext = createContext();

export const AttachmentProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);

  
  const [uploadHandler, setUploadHandler] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const openModal = (options) => {
    const handler = typeof options?.onUpload === 'function' ? options.onUpload : null;
    setUploadHandler(() => handler);
    setIsOpen(true);
  };
  const closeModal = () => {
    setIsOpen(false);
    setUploadHandler(null);
  };

  const submitAttachments = async () => {
    if (!uploadHandler) {
      // no backend target registered - keep the old behaviour (just close)
      closeModal();
      return;
    }
    if (attachments.length === 0) return;
    setIsUploading(true);
    try {
      await uploadHandler(attachments);
      setAttachments([]);
      closeModal();
    } catch {
      // handler shows its own error; keep the files so the user can retry
    } finally {
      setIsUploading(false);
    }
  };

  const addAttachment = (file) => {
    const isImage = file.type?.startsWith('image/') || file.type === 'link';
    const preview = file.type === 'link' ? file.url : (isImage ? URL.createObjectURL(file) : null);

    const newAttachment = {
      id: Date.now().toString(),
      file: file.type === 'link' ? null : file,
      name: file.type === 'link' ? file.url : file.name,
      size: file.type === 'link' ? 0 : file.size,
      type: file.type === 'link' ? 'link' : file.type,
      preview: preview
    };

    setAttachments((prev) => [...prev, newAttachment]);
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter(att => att.id !== id));
  };

  return (
    <AttachmentContext.Provider value={{ isOpen, openModal, closeModal, attachments, addAttachment, removeAttachment, submitAttachments, isUploading }}>
      {children}
    </AttachmentContext.Provider>
  );
};

export const useAttachments = () => useContext(AttachmentContext);