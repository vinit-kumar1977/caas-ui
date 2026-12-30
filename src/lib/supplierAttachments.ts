import api from "@/services/api";

// Large PDFs can take longer than the default request timeout.
export const ATTACHMENT_TIMEOUT = 5 * 60 * 1000;

export const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** POST /suppliers/:id/attachments (multipart: files[]). */
export const uploadSupplierAttachments = async (supplierId, files) => {
  const body = new FormData();
  files.forEach((file) => body.append("files", file));
  const { data } = await api.post(`/suppliers/${supplierId}/attachments`, body, {
    headers: { "Content-Type": undefined },
    timeout: ATTACHMENT_TIMEOUT,
  });
  return data;
};

/**
 * GET /suppliers/:id/attachments/:attachmentId/download as a Blob. The endpoint needs the auth
 * header, so it can't be a plain link; the blob is typed from the stored mimeType so PDFs and
 * images render inline even though the server sends them as an attachment.
 */
export const fetchSupplierAttachment = async (supplierId, attachment) => {
  const response = await api.get(`/suppliers/${supplierId}/attachments/${attachment.id}/download`, {
    responseType: "blob",
    timeout: ATTACHMENT_TIMEOUT,
  });
  return new Blob([response.data], { type: attachment.mimeType || response.data?.type || "application/octet-stream" });
};

export const saveBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName || "document";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
