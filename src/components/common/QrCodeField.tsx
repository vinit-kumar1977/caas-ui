import React, { useState, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { ScanLine, X } from "lucide-react";
import { FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";
import { BrowserMultiFormatReader } from "@zxing/browser";

const ScannerHelper = ({ onScan }) => {
  const videoRef = useRef(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    let controlsPromise = null;
    
    if (videoRef.current) {
      controlsPromise = codeReader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result, error) => {
          if (result) {
            onScanRef.current(result.getText());
          }
        }
      );
    }

    return () => {
      if (controlsPromise) {
        controlsPromise
          .then((controls) => {
            if (controls) controls.stop();
          })
          .catch((err) => console.error("Camera stop error:", err));
      }
    };
  }, []);

  return (
    <div className="relative w-full bg-black rounded-md overflow-hidden shadow-inner">
      <video ref={videoRef} className="w-full h-[250px] object-cover" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[70%] h-[70%] border-2 border-primary/60 rounded-xl relative">
          <div className="absolute w-4 h-4 border-t-2 border-l-2 border-primary -top-1 -left-1" />
          <div className="absolute w-4 h-4 border-t-2 border-r-2 border-primary -top-1 -right-1" />
          <div className="absolute w-4 h-4 border-b-2 border-l-2 border-primary -bottom-1 -left-1" />
          <div className="absolute w-4 h-4 border-b-2 border-r-2 border-primary -bottom-1 -right-1" />
        </div>
      </div>
    </div>
  );
};

export default function QrCodeField({ name, label, required }) {
  const { control } = useFormContext();
  const [isScanning, setIsScanning] = useState(false);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          {label && (
            <label className="text-[11px] font-medium text-foreground/90 text-start block">
              {label} {required && <span className="text-destructive">*</span>}
            </label>
          )}
          <FormControl>
            <div className="flex flex-col space-y-3">
              <div className="flex w-full space-x-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Scan or enter QR value..."
                    value={field.value || ""}
                    onChange={field.onChange}
                    // Height updated to h-8 min-h-8 py-0
                    className="flex h-8 min-h-8 py-0 w-full rounded-md border border-input bg-background pl-3 pr-3 text-sm text-foreground shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsScanning(!isScanning)}
                  className={`flex h-8 px-3 items-center justify-center rounded-md border border-input transition-colors shrink-0 shadow-sm ${isScanning ? 'bg-red-50 hover:bg-red-100 dark:bg-red-950/30' : 'bg-muted/50 hover:bg-muted'}`}
                  title={isScanning ? "Close Scanner" : "Open Camera Scanner"}
                >
                  {isScanning ? <X className="w-4 h-4 text-red-500" /> : <ScanLine className="w-4 h-4 text-primary" />}
                </button>
              </div>
              
              {isScanning && (
                <div className="w-full rounded-md border border-border p-1 bg-muted/20 animate-in fade-in zoom-in-95 duration-200">
                  <ScannerHelper 
                    onScan={(text) => {
                      field.onChange(text);
                      setIsScanning(false);
                    }} 
                  />
                  <p className="text-xs text-center text-muted-foreground mt-2 mb-1">
                    Point camera at a QR Code
                  </p>
                </div>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}