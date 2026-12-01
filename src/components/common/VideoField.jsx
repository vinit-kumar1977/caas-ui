import React, { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { Video, UploadCloud, X, Eye, Loader2 } from "lucide-react";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import moduleApi from "@/services/moduleApi";
import { notify } from "@/components/Notify";
import { ATTACHMENT_TIMEOUT } from "@/lib/supplierAttachments";

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; 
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

const VideoUploader = ({ field }) => {
  const value = field.value && typeof field.value === "object" ? field.value : null;
  const [isUploading, setIsUploading] = useState(false);
  const [localUrl, setLocalUrl] = useState(null); 
  const remoteUrl = useAuthedBlobUrl(value?.url, !localUrl && !!value?.url);
  const previewUrl = localUrl || remoteUrl;

  useEffect(() => () => {
    if (localUrl) URL.revokeObjectURL(localUrl);
  }, [localUrl]);

  const handleSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; 
    if (!file) return;

    if (file.size > MAX_VIDEO_SIZE) {
      notify({ type: "error", message: "Video must not exceed 50 MB." });
      return;
    }
    setIsUploading(true);
    try {
      const uploaded = await uploadFormFile(file);
      setLocalUrl(URL.createObjectURL(file));
      field.onChange(uploaded); 
    } catch (error) {
      console.error("Video upload failed:", error);
      notify({ type: "error", message: getErrorMessage(error, "Video upload failed") });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setLocalUrl(null);
    field.onChange(null);
  };

  if (value?.url) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between p-2 border rounded-md bg-background hover:bg-accent/50 transition-colors">
          <div className="flex items-center space-x-3 overflow-hidden">
            <Video className="h-8 w-8 p-1.5 shrink-0 text-primary bg-primary/10 rounded-md" />

            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate max-w-[200px]" title={value.name}>
                {value.name || "Uploaded Video"}
              </span>

              {previewUrl && (
                <button
                  type="button"
                  className="text-[11px] flex items-center text-blue-600 hover:text-blue-800 hover:underline mt-0.5 w-fit"
                  onClick={() => window.open(previewUrl, "_blank", "noopener")}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  View Video
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-md text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {previewUrl ? (
          <div className="relative rounded-lg overflow-hidden border border-border bg-black/5">
            <video src={previewUrl} controls className="w-full max-h-[250px] object-contain" />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-border p-6 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading preview...
          </div>
        )}
      </div>
    );
  }
  return (
    <label
      className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors border-muted-foreground/25 hover:bg-accent
        ${isUploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <input
        type="file"
        accept="video/mp4,video/webm,video/ogg,video/quicktime"
        className="hidden"
        disabled={isUploading}
        onChange={handleSelect}
      />

      <div className="rounded-full bg-secondary p-3 mb-3">
        {isUploading ? (
          <Loader2 className="h-6 w-6 text-secondary-foreground animate-spin" />
        ) : (
          <UploadCloud className="h-6 w-6 text-secondary-foreground" />
        )}
      </div>

      <p className="text-sm font-medium text-center">
        {isUploading ? "Uploading..." : "Click to select a video"}
      </p>

      <p className="text-xs text-muted-foreground mt-1 text-center">
        MP4, WebM, OGG, MOV (Max 50 MB)
      </p>
    </label>
  );
};
export default function VideoField({ name, label, required }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full text-left">
          {label && (
            <label className="text-sm font-medium text-foreground/90 block mb-1">
              {label}{" "}
              {required && <span className="text-destructive">*</span>}
            </label>
          )}

          <FormControl>
            <div className="space-y-4">
              <VideoUploader field={field} />
            </div>
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}