import React, { useState, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { Scan, X } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { BrowserMultiFormatReader } from "@zxing/browser";

const ScannerHelper = ({ onScan }) => {
  const videoRef = useRef(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    let scannerControls = null;
    let isMounted = true;

    const startCamera = async () => {
      if (!videoRef.current) return;
      
      try {
        const controls = await codeReader.decodeFromVideoDevice(
          undefined, 
          videoRef.current,
          (result, error) => {
            if (result && isMounted) {
              onScanRef.current(result.getText());
            }
          }
        );
        
        if (isMounted) {
          scannerControls = controls;
        } else {
          if (controls && typeof controls.stop === 'function') {
            controls.stop();
          }
        }
      } catch (err) {
        console.error("Camera Error:", err);
      }
    };

    startCamera();

    return () => {
      isMounted = false; 
      if (scannerControls && typeof scannerControls.stop === 'function') {
        scannerControls.stop(); 
      }
    };
  }, []);

  return (
    <div className="relative w-full bg-black rounded-md overflow-hidden shadow-inner">
      <video ref={videoRef} className="w-full h-[200px] object-cover" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[85%] h-[40%] border-2 border-primary/60 rounded-md relative flex items-center justify-center">
          <div className="w-[90%] h-[2px] bg-red-500/50 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default function BarCodeField({ name, label, required }) {
  const { control } = useFormContext();
  const [isScanning, setIsScanning] = useState(false);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          <FormLabel className="text-[11px] font-medium text-foreground/90 text-start block">{label} {required && <span className="text-red-500">*</span>}</FormLabel>
          <FormControl>
            <div className="flex flex-col space-y-3">
              <div className="flex w-full space-x-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Scan or enter Barcode..."
                    value={field.value || ""}
                    onChange={field.onChange}
                    className="flex h-8 min-h-8 py-0 w-full rounded-md border border-input bg-background pl-3 pr-3 text-sm text-foreground shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setIsScanning(!isScanning)}
                  className={`h-8 px-3 flex items-center justify-center rounded-md border border-input transition-colors shrink-0 shadow-sm ${isScanning ? 'bg-red-50 hover:bg-red-100 dark:bg-red-950/30' : 'bg-muted/50 hover:bg-muted'}`}
                  title={isScanning ? "Close Scanner" : "Open Barcode Scanner"}
                >
                  {isScanning ? <X className="w-4 h-4 text-red-500" /> : <Scan className="w-4 h-4 text-primary" />}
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
                    Align the barcode within the frame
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