import React, { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useFormContext } from "react-hook-form";
import { UploadCloud, File as FileIcon, X, Image as ImageIcon, Eye, Loader2 } from "lucide-react";

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import moduleApi from "@/services/moduleApi";
import { notify } from "@/components/Notify";
import { ATTACHMENT_TIMEOUT } from "@/lib/supplierAttachments";

const IMAGE_EXTENSIONS = /\.(jpeg|jpg|png|gif|webp|svg|bmp)$/i;
const uploadFormFile = async (file) => {
  const body = new FormData();
  body.append("file", file);

  const { data } = await moduleApi.post("/form-records/upload", body, {
    headers: { "Content-Type": undefined }, 
    timeout: ATTACHMENT_TIMEOUT,
  });

  return data?.data;
};
const toApiPath = (url) => String(url).replace(/^\/api\/v1/, "");

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.error?.details?.[0]?.message ||
  error?.response?.data?.message ||
  fallback;
const useAuthedBlobUrl = (url, enabled) => {
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!enabled || !url) return undefined;

    let objectUrl = null;
    let cancelled = false;

    moduleApi
      .get(toApiPath(url), { responseType: "blob", timeout: ATTACHMENT_TIMEOUT })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setBlobUrl(objectUrl);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, enabled]);

  return blobUrl;
};

const FileThumb = ({ file, isImage, fileName }) => {
  const thumbUrl = useAuthedBlobUrl(file?.url, isImage);

  if (isImage && thumbUrl) {
    return (
      <img
        src={thumbUrl}
        alt={fileName}
        className="h-20 w-20 object-cover rounded-lg border shrink-0"
      />
    );
  }

  return <FileIcon className="h-14 w-14 p-3 shrink-0 text-primary bg-primary/10 rounded-lg" />;
};

const FileDropzoneField = ({
  name,
  label,
  required = false,
  disabled = false,
  maxFiles = 1,
  type = "file",
  maxSize = 5242880,
}) => {
  const { control, setValue, watch } = useFormContext();
  const [isUploading, setIsUploading] = useState(false);
  const value = watch(name);
  const currentFiles = Array.isArray(value) ? value : value ? [value] : [];

  const acceptConfig =
    type === "image"
      ? { "image/*": [".jpeg", ".png", ".jpg", ".gif", ".webp"] }
      : {
          "application/pdf": [".pdf"],
          "application/msword": [".doc"],
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
          "image/*": [".jpeg", ".png", ".jpg"],
          "text/plain": [".txt"],
        };

  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (!acceptedFiles.length) return;

      setIsUploading(true);
      try {
        const uploaded = [];
        for (const file of acceptedFiles.slice(0, maxFiles)) {
          uploaded.push(await uploadFormFile(file));
        }

        const next =
          maxFiles === 1
            ? uploaded[0]
            : [...currentFiles, ...uploaded].slice(0, maxFiles);

        setValue(name, next, { shouldValidate: true, shouldDirty: true });
      } catch (error) {
        console.error("File upload failed:", error);
        notify({ type: "error", message: getErrorMessage(error, "File upload failed") });
      } finally {
        setIsUploading(false);
      }
    },
    [setValue, name, maxFiles, value]
  );

  const onDropRejected = useCallback((rejections) => {
    const reason = rejections?.[0]?.errors?.[0]?.message || "File was rejected";
    notify({ type: "error", message: reason });
  }, []);

  const removeFile = (indexToRemove) => {
    const updatedFiles = currentFiles.filter((_, index) => index !== indexToRemove);

    setValue(
      name,
      maxFiles === 1 ? null : updatedFiles,
      { shouldValidate: true, shouldDirty: true }
    );
  };

  const openFile = async (file) => {
    try {
      const res = await moduleApi.get(toApiPath(file.url), {
        responseType: "blob",
        timeout: ATTACHMENT_TIMEOUT,
      });
      const blob = new Blob([res.data], {
        type: file.mimeType || res.data?.type || "application/octet-stream",
      });
      const objectUrl = URL.createObjectURL(blob);
      window.open(objectUrl, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (error) {
      notify({ type: "error", message: getErrorMessage(error, "Could not open the file") });
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept: acceptConfig,
    maxFiles,
    maxSize,
    disabled: disabled || isUploading,
  });

  return (
    <FormField
      control={control}
      name={name}
      render={() => (
        <FormItem className="flex flex-col gap-0 space-y-0 w-full text-left">
          {label && (
            <label className="text-[11px] font-medium text-foreground/90 block mb-1">
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}

          <FormControl>
            <div className="space-y-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors
                  ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:bg-accent"}
                  ${disabled || isUploading ? "opacity-50 cursor-not-allowed" : ""}
                `}
              >
                <input {...getInputProps()} />
                <div className="rounded-full bg-secondary p-3 mb-3">
                  {isUploading ? (
                    <Loader2 className="h-6 w-6 text-secondary-foreground animate-spin" />
                  ) : type === "image" ? (
                    <ImageIcon className="h-6 w-6 text-secondary-foreground" />
                  ) : (
                    <UploadCloud className="h-6 w-6 text-secondary-foreground" />
                  )}
                </div>
                <p className="text-sm font-medium text-center">
                  {isUploading
                    ? "Uploading..."
                    : isDragActive
                      ? "Drop files here..."
                      : `Drag & drop ${type === "image" ? "images" : "files (PDF, DOC, JPG)"} here`}
                </p>
                <p className="text-xs text-muted-foreground mt-1 text-center">
                  or click to select files (Max {maxFiles} {maxFiles === 1 ? "file" : "files"})
                </p>
              </div>

              {currentFiles.length > 0 && (
                <div className="space-y-2">
                  {currentFiles.map((file, index) => {
                    const mimeType = file?.mimeType || file?.type || "";
                    const fileName =
                      typeof file === "string"
                        ? file.split("/").pop()
                        : file?.name || file?.originalName || "Uploaded File";

                    const isImage =
                      type === "image" ||
                      mimeType.startsWith("image/") ||
                      IMAGE_EXTENSIONS.test(fileName);

                    return (
                      <div
                        key={file?.url || index}
                        className="flex items-center justify-between p-2 border rounded-md bg-background hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex items-center space-x-3 overflow-hidden">
                          <FileThumb file={file} isImage={isImage} fileName={fileName} />

                          <div className="flex flex-col overflow-hidden">
                            <span
                              className="text-sm font-medium truncate max-w-[240px]"
                              title={fileName}
                            >
                              {fileName}
                            </span>

                            {file?.url && (
                              <button
                                type="button"
                                className="text-[11px] flex items-center text-blue-600 hover:text-blue-800 hover:underline mt-0.5 w-fit"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openFile(file);
                                }}
                              >
                                <Eye className="h-3 w-3 mr-1" /> View File
                              </button>
                            )}
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                          disabled={disabled}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FileDropzoneField;