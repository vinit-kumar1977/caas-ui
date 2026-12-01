// import React, { useMemo, useState, useCallback } from "react";
// import * as XLSX from "xlsx";
// import {
//   UploadCloud,
//   FileSpreadsheet,
//   ArrowRight,
//   ArrowLeft,
//   Download,
//   CheckCircle2,
//   XCircle,
//   AlertTriangle,
//   Loader2,
//   X,
// } from "lucide-react";
// import FullScreenModal from "@/components/common/FullScreenModal";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { useImportFlow } from "@/hooks/api";
// import { getImportErrorMessage, validateImportFile } from "@/lib/importHelpers";

// const SKIP_VALUE = "__skip__";

// const normalize = (str) => String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// const guessMapping = (dbFields, headers) => {
//   const mapping = {};
//   const used = new Set();
//   dbFields.forEach((field) => {
//     const keys = [normalize(field.name), normalize(field.label)];
//     const match = headers.find((h) => !used.has(h) && keys.includes(normalize(h)));
//     if (match) {
//       mapping[field.name] = match;
//       used.add(match);
//     }
//   });
//   return mapping;
// };

// const cellText = (v) => {
//   if (v === null || v === undefined) return "";
//   if (typeof v === "object") return v.text ?? v.result ?? (v instanceof Date ? v.toISOString().slice(0, 10) : JSON.stringify(v));
//   return String(v);
// };

// const STEPS = [
//   { key: "upload", label: "Upload File" },
//   { key: "mapping", label: "Map Columns" },
//   { key: "result", label: "Import" },
// ];

// const Stepper = ({ step }) => {
//   const activeIndex = STEPS.findIndex((s) => s.key === step);
//   return (
//     <div className="flex items-center gap-2 mb-6">
//       {STEPS.map((s, i) => (
//         <React.Fragment key={s.key}>
//           <div className="flex items-center gap-2">
//             <div
//               className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
//                 i < activeIndex
//                   ? "bg-emerald-500 text-white"
//                   : i === activeIndex
//                   ? "bg-primary text-primary-foreground"
//                   : "bg-slate-100 text-slate-400"
//               }`}
//             >
//               {i < activeIndex ? <CheckCircle2 size={14} /> : i + 1}
//             </div>
//             <span
//               className={`text-sm font-medium hidden sm:inline ${
//                 i <= activeIndex ? "text-slate-800" : "text-slate-400"
//               }`}
//             >
//               {s.label}
//             </span>
//           </div>
//           {i < STEPS.length - 1 && <div className="flex-1 h-px bg-slate-200 min-w-4" />}
//         </React.Fragment>
//       ))}
//     </div>
//   );
// };

// const BulkImportModal = ({
//   isOpen,
//   onClose,
//   moduleName: moduleNameProp,
//   moduleLabel,
//   endpoint,
//   queryKey,
//   isModule = false,
// }) => {
//   const moduleName = moduleNameProp || moduleLabel || "Records";
//   const [step, setStep] = useState("upload");
//   const [file, setFile] = useState(null);
//   const [preview, setPreview] = useState(null); 
//   const [mapping, setMapping] = useState({}); 
//   const [importId, setImportId] = useState(null);
//   const [isDragging, setIsDragging] = useState(false);
//   const [uploadError, setUploadError] = useState("");
//   const [startFailure, setStartFailure] = useState("");

//   const { previewM, startM, statusQ, previewFile, startImport } = useImportFlow({
//     endpoint,
//     importId,
//     queryKey,
//     moduleName,
//     isModule,
//   });

//   const status = statusQ.data;
//   const startError = startM.error
//     ? getImportErrorMessage(startM.error, "Could not start import")
//     : startFailure;
//   const statusError = statusQ.error ? getImportErrorMessage(statusQ.error, "Could not fetch import status") : "";

//   const dbFields = preview?.dbFields || [];
//   const headers = preview?.headers || [];
//   // selectable Excel columns: skip blank / duplicate header cells
//   const headerOptions = useMemo(() => [...new Set(headers.filter(Boolean))], [headers]);
//   // base-ui Select needs `items` to show a label instead of the raw value (e.g. "__skip__")
//   const selectItems = useMemo(
//     () => [{ value: SKIP_VALUE, label: "— Skip this field —" }, ...headerOptions.map((h) => ({ value: h, label: h }))],
//     [headerOptions]
//   );
//   const slug = moduleName.replace(/\s+/g, "-").toLowerCase();

//   const resetAll = useCallback(() => {
//     setStep("upload");
//     setFile(null);
//     setPreview(null);
//     setMapping({});
//     setImportId(null);
//     setUploadError("");
//     setStartFailure("");
//     previewM.reset();
//     startM.reset();
//   }, []);


//   const handleFile = async (selected) => {
//     setUploadError("");
//     const problem = validateImportFile(selected);
//     if (problem) return setUploadError(problem);

//     try {
//       const result = await previewFile(selected);
//       if (!result.headers.length) return setUploadError("The first row must contain column headers.");
//       if (!result.totalRows) return setUploadError("No data rows found below the header row.");
//       if (!result.dbFields.length) return setUploadError("This module has no importable fields.");

//       setFile(selected);
//       setPreview(result);
//       setMapping(guessMapping(result.dbFields, result.headers));
//       setStep("mapping");
//     } catch (err) {
//       setUploadError(getImportErrorMessage(err, "Could not read this file."));
//     }
//   };

//   const handleFileInput = (e) => {
//     const selected = e.target.files?.[0];
//     if (selected) handleFile(selected);
//     e.target.value = "";
//   };

//   const handleDrop = (e) => {
//     e.preventDefault();
//     setIsDragging(false);
//     const selected = e.dataTransfer.files?.[0];
//     if (selected) handleFile(selected);
//   };

//   const downloadTemplate = () => {
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([dbFields.map((f) => f.label)]), "Template");
//     XLSX.writeFile(wb, `${slug}-import-template.xlsx`);
//   };

//   // ---------- Step 2: mapping ----------
//   const usedHeaders = useMemo(() => new Set(Object.values(mapping).filter(Boolean)), [mapping]);
//   const requiredUnmapped = dbFields.filter((f) => f.required && !mapping[f.name]);

//   const updateMapping = (fieldName, headerValue) =>
//     setMapping((prev) => ({ ...prev, [fieldName]: headerValue === SKIP_VALUE ? "" : headerValue }));

//   const mappedCount = usedHeaders.size;

//   // ---------- Step 3: start + poll ----------
//   const handleImport = async () => {
//     const payloadMapping = {};
//     Object.entries(mapping).forEach(([dbField, header]) => {
//       if (header) payloadMapping[header] = dbField;
//     });

//     setStartFailure("");
//     setStep("result");
//     try {
//       const res = await startImport({
//         fileId: preview.fileId,
//         filePath: preview.filePath,
//         totalRows: preview.totalRows,
//         mapping: payloadMapping,
//       });
//       setImportId(res.importId);
//     } catch (err) {
//       setStartFailure(getImportErrorMessage(err, "Could not start import"));
//     }
//   };

//   const isRunning =
//     step === "result" &&
//     !startError &&
//     (startM.isPending || !importId || (!status?.isDone && !statusError));
//   const progressPct = status?.total ? Math.min(100, Math.round((status.processed / status.total) * 100)) : 0;

//   const downloadErrorReport = () => {
//     if (!status?.errors?.length) return;
//     const ws = XLSX.utils.json_to_sheet(status.errors.map((message, i) => ({ "#": i + 1, Error: message })));
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Errors");
//     XLSX.writeFile(wb, `${slug}-import-errors.xlsx`);
//   };

//   const handleClose = () => {
    
//     if (!isRunning) resetAll();
//     onClose?.();
//   };

//   const noConfig = !endpoint;

//   return (
//     <FullScreenModal
//       isOpen={isOpen}
//       onClose={handleClose}
//       title={`Import ${moduleName}`}
//       subtitle="Upload an Excel file, match its columns to your fields, then import in bulk."
//     >
//       <div className="max-w-5xl mx-auto">
//         {noConfig ? (
//           <p className="text-sm text-red-500 py-16 text-center">Import needs an `endpoint` for "{moduleName}".</p>
//         ) : (
//           <>
//             <Stepper step={step} />

//             {/* ---------------- STEP 1: UPLOAD ---------------- */}
//             {step === "upload" && (
//               <div className="flex flex-col items-center">
//                 <div
//                   onDragOver={(e) => {
//                     e.preventDefault();
//                     setIsDragging(true);
//                   }}
//                   onDragLeave={() => setIsDragging(false)}
//                   onDrop={handleDrop}
//                   className={`w-full border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center transition-colors ${
//                     isDragging ? "border-primary bg-primary/5" : "border-slate-200 bg-slate-50"
//                   }`}
//                 >
//                   {previewM.isPending ? (
//                     <>
//                       <Loader2 size={32} className="animate-spin text-primary mb-3" />
//                       <p className="text-sm text-slate-600">Uploading and reading your file...</p>
//                     </>
//                   ) : (
//                     <>
//                       <UploadCloud size={36} className="text-slate-400 mb-3" />
//                       <p className="text-sm font-medium text-slate-700">Drag & drop your Excel file here, or</p>
//                       <label className="mt-3 cursor-pointer">
//                         <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
//                           Browse File
//                         </span>
//                         <input type="file" accept=".xlsx" className="hidden" onChange={handleFileInput} />
//                       </label>
//                       <p className="text-xs text-slate-400 mt-3">
//                         .xlsx file, up to 25 MB — first row must be column headers
//                       </p>
//                     </>
//                   )}
//                   {uploadError && (
//                     <p className="text-xs text-red-500 mt-3 flex items-center gap-1">
//                       <AlertTriangle size={14} /> {uploadError}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* ---------------- STEP 2: MAPPING ---------------- */}
//             {step === "mapping" && preview && (
//               <div>
//                 <div className="flex flex-wrap items-center gap-2 mb-4 text-sm text-slate-500">
//                   <FileSpreadsheet size={16} />
//                   <span className="font-medium text-slate-700">{file?.name}</span>
//                   <span>· {preview.totalRows} rows detected</span>
//                   <button
//                     onClick={downloadTemplate}
//                     className="ml-auto text-xs text-primary font-medium flex items-center gap-1 hover:underline"
//                   >
//                     <Download size={12} /> Download template
//                   </button>
//                 </div>

//                 <div className="border border-slate-200 rounded-xl overflow-hidden">
//                   <div className="grid grid-cols-2 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase">
//                     <span>Your Field</span>
//                     <span>Excel Column</span>
//                   </div>
//                   <div className="divide-y divide-slate-100 max-h-[40vh] overflow-y-auto">
//                     {dbFields.map((field) => (
//                       <div key={field.name} className="grid grid-cols-2 items-center px-4 py-2.5">
//                         <div className="text-sm text-slate-700">
//                           {field.label} {field.required && <span className="text-red-500">*</span>}
//                         </div>
//                         <Select
//                           items={selectItems}
//                           value={mapping[field.name] || SKIP_VALUE}
//                           onValueChange={(val) => updateMapping(field.name, val)}
//                         >
//                           <SelectTrigger className="h-9 w-full">
//                             <SelectValue placeholder="— Skip this field —" />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value={SKIP_VALUE}>— Skip this field —</SelectItem>
//                             {headerOptions.map((h) => (
//                               <SelectItem
//                                 key={h}
//                                 value={h}
//                                 disabled={usedHeaders.has(h) && mapping[field.name] !== h}
//                               >
//                                 {h}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {requiredUnmapped.length > 0 && (
//                   <p className="text-xs text-amber-600 mt-3 flex items-center gap-1.5">
//                     <AlertTriangle size={14} />
//                     Map all required fields before continuing: {requiredUnmapped.map((f) => f.label).join(", ")}
//                   </p>
//                 )}

//                 {preview.sampleRows.length > 0 && (
//                   <div className="mt-5">
//                     <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
//                       First {preview.sampleRows.length} rows of your file
//                     </p>
//                     <div className="border border-slate-200 rounded-xl overflow-auto max-h-48">
//                       <table className="min-w-full text-xs">
//                         <thead className="bg-slate-50 sticky top-0">
//                           <tr>
//                             {headers.map((h, i) => (
//                               <th key={i} className="px-3 py-2 text-left font-semibold text-slate-500 whitespace-nowrap">
//                                 {h}
//                               </th>
//                             ))}
//                           </tr>
//                         </thead>
//                         <tbody className="divide-y divide-slate-100">
//                           {preview.sampleRows.map((row, r) => (
//                             <tr key={r}>
//                               {headers.map((_, c) => (
//                                 <td key={c} className="px-3 py-1.5 text-slate-700 whitespace-nowrap">
//                                   {cellText(row?.[c])}
//                                 </td>
//                               ))}
//                             </tr>
//                           ))}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* ---------------- STEP 3: IMPORT RESULT ---------------- */}
//             {step === "result" && (
//               <div>
//                 {startError && (
//                   <div className="flex flex-col items-center justify-center py-16 text-center">
//                     <XCircle size={28} className="text-red-500 mb-3" />
//                     <p className="text-sm font-medium text-slate-700">Import could not be started</p>
//                     <p className="text-xs text-red-500 mt-1 max-w-md">{startError}</p>
//                   </div>
//                 )}

//                 {statusError && !status?.isDone && (
//                   <p className="text-xs text-amber-600 flex items-center gap-1.5 mb-4">
//                     <AlertTriangle size={14} /> {statusError}
//                   </p>
//                 )}

//                 {!startError && isRunning && (
//                   <div className="flex flex-col items-center justify-center py-16">
//                     <Loader2 size={28} className="animate-spin text-primary mb-3" />
//                     <p className="text-sm text-slate-600">
//                       {status?.total
//                         ? `Importing ${status.processed} / ${status.total} (${status.status})...`
//                         : "Starting import..."}
//                     </p>
//                     <div className="w-full max-w-sm h-2 bg-slate-100 rounded-full mt-4 overflow-hidden">
//                       <div className="h-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
//                     </div>
//                     <p className="text-xs text-slate-400 mt-3">
//                       Records are processed in batches on the server — you can safely close this window.
//                     </p>
//                   </div>
//                 )}

//                 {status?.isDone && (
//                   <div>
//                     {status.status === "failed" && (
//                       <p className="text-sm text-red-500 mb-4 flex items-center gap-1.5">
//                         <XCircle size={16} /> The import failed. No rows were saved.
//                       </p>
//                     )}
//                     <div className="flex gap-4 mb-5">
//                       <div className="flex-1 border border-slate-200 bg-slate-50 rounded-xl p-4 text-center">
//                         <p className="text-2xl font-bold text-slate-700">{status.total}</p>
//                         <p className="text-xs text-slate-500">Total rows</p>
//                       </div>
//                       <div className="flex-1 border border-emerald-200 bg-emerald-50 rounded-xl p-4 text-center">
//                         <p className="text-2xl font-bold text-emerald-600">{status.success}</p>
//                         <p className="text-xs text-emerald-700">Imported successfully</p>
//                       </div>
//                       <div className="flex-1 border border-red-200 bg-red-50 rounded-xl p-4 text-center">
//                         <p className="text-2xl font-bold text-red-500">{status.failed}</p>
//                         <p className="text-xs text-red-600">Failed</p>
//                       </div>
//                     </div>

//                     {status.errors.length > 0 && (
//                       <div>
//                         <div className="flex items-center justify-between mb-2">
//                           <p className="text-sm font-medium text-slate-700">Errors</p>
//                           <button
//                             onClick={downloadErrorReport}
//                             className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
//                           >
//                             <Download size={12} /> Download error report
//                           </button>
//                         </div>
//                         <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-64 overflow-y-auto">
//                           {status.errors.map((message, i) => (
//                             <div key={i} className="px-3 py-2 text-xs text-red-500">
//                               {message}
//                             </div>
//                           ))}
//                         </div>
//                         <p className="text-xs text-slate-400 mt-2">
//                           The server saves rows in batches of 500, so one error can cover a whole batch.
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* ---------------- FOOTER ACTIONS ---------------- */}
//             <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
//               <div>
//                 {step === "mapping" && (
//                   <Button variant="outline" onClick={resetAll}>
//                     <ArrowLeft size={14} className="mr-1.5" /> Back
//                   </Button>
//                 )}
//                 {step === "result" && startError && (
//                   <Button variant="outline" onClick={() => { startM.reset(); setStartFailure(""); setStep("mapping"); }}>
//                     <ArrowLeft size={14} className="mr-1.5" /> Back
//                   </Button>
//                 )}
//               </div>

//               <div className="flex gap-2">
//                 {step === "mapping" && (
//                   <Button disabled={requiredUnmapped.length > 0 || mappedCount === 0} onClick={handleImport}>
//                     Import {preview?.totalRows} Record{preview?.totalRows === 1 ? "" : "s"}{" "}
//                     <ArrowRight size={14} className="ml-1.5" />
//                   </Button>
//                 )}
//                 {step === "result" && (
//                   <Button variant={isRunning ? "outline" : "default"} onClick={handleClose}>
//                     <X size={14} className="mr-1.5" /> {isRunning ? "Close" : "Done"}
//                   </Button>
//                 )}
//               </div>
//             </div>
//           </>
//         )}
//       </div>
//     </FullScreenModal>
//   );
// };

// export default BulkImportModal;