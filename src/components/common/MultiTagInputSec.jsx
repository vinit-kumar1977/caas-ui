import { useState } from "react";
import { useSelector } from "react-redux";
import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

const MultiTagInputSec = ({
  name,
  label,
  placeholder = "Enter a tag and press Enter",
  isDisabled,
  isRequired,
  addClass,
}) => {
  const { control } = useFormContext();
  const [inputValue, setInputValue] = useState("");
  const [duplicateError, setDuplicateError] = useState("");

  const themeMode = useSelector((state) => state.theme?.mode);
  
  const textColorClass = themeMode === "dark" || themeMode === true ? "dark_text-color" : "text-primary";

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const tags = Array.isArray(field.value) ? field.value : [];

        const handleKeyDown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (inputValue.trim()) {
              const newTag = inputValue.trim();
              
              const isDuplicate = tags.some(
                (tag) => tag.toLowerCase() === newTag.toLowerCase()
              );

              if (isDuplicate) {
                setDuplicateError(`"${newTag}" has already been added!`);
                setTimeout(() => setDuplicateError(""), 3000);
              } else {
                field.onChange([...tags, newTag]); 
                setInputValue("");
                setDuplicateError("");
              }
            }
          }
        };

        const removeTag = (index) => {
          const updatedTags = tags.filter((_, i) => i !== index);
          field.onChange(updatedTags); 
        };

        return (
          <FormItem className={`gap-0 ${label === "Options" && addClass ? addClass : ""}`}>
            {label && (
              <label className={`text-[11px] font-medium ${textColorClass}`}>
                {label} {isRequired && <span className="text-red-500">*</span>}
              </label>
            )}
            
            <FormControl>
              <div className="flex flex-wrap gap-2 p-2 rounded min-h-[40px] border border-input bg-transparent relative">
                {tags.map((tag, index) => (
                  <div
                    key={index}
                    className={`flex border border-primary ${
                      themeMode === "dark" || themeMode === true ? "text-white" : "text-primary"
                    } items-center text-xs md:text-sm px-2 py-0.5 rounded-full`}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
                      className={`ml-2 focus:outline-0 ${
                        themeMode === "dark" || themeMode === true ? "text-white" : "text-primary"
                      }`}
                      disabled={isDisabled}
                    >
                      {!isDisabled && <span className="cursor-pointer">×</span>}
                    </button>
                  </div>
                ))}
                <input
                  className={`flex-grow text-sm min-w-[100px] bg-transparent focus:outline-none ${
                    themeMode === "dark" || themeMode === true
                      ? "placeholder:text-white text-white"
                      : "text-primary"
                  }`}
                  value={inputValue}
                  disabled={isDisabled}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (duplicateError) setDuplicateError("");
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                />
              </div>
            </FormControl>
            
            {duplicateError && (
              <p className="text-[10px] font-medium text-red-500 mt-1">
                {duplicateError}
              </p>
            )}
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default MultiTagInputSec;

// import { useState } from "react";
// import { useSelector } from "react-redux";
// import { useFormContext } from "react-hook-form";
// import {
//   FormControl,
//   FormField,
//   FormItem,
//   FormMessage,
// } from "@/components/ui/form";

// const MultiTagInputSec = ({
//   name,
//   label,
//   placeholder = "Enter a tag and press Enter",
//   isDisabled,
//   isRequired,
//   addClass,
// }) => {
//   const { control } = useFormContext();
//   const [inputValue, setInputValue] = useState("");

//   const themeMode = useSelector((state) => state.theme?.mode);
  
//   const textColorClass = themeMode === "dark" || themeMode === true ? "dark_text-color" : "text-primary";

//   return (
//     <FormField
//       control={control}
//       name={name}
//       render={({ field }) => {
//         const tags = Array.isArray(field.value) ? field.value : [];

//         const handleKeyDown = (e) => {
//           if (e.key === "Enter") {
//             e.preventDefault();
//             if (inputValue.trim()) {
//               const newTag = inputValue.trim();
//               if (!tags.includes(newTag)) {
//                 field.onChange([...tags, newTag]); 
//               }
//               setInputValue("");
//             }
//           }
//         };

//         const removeTag = (index) => {
//           const updatedTags = tags.filter((_, i) => i !== index);
//           field.onChange(updatedTags); 
//         };

//         return (
//           <FormItem className={`gap-0 ${label === "Options" && addClass ? addClass : ""}`}>
//             {label && (
//               <label className={`text-[11px] font-medium ${textColorClass}`}>
//                 {label} {isRequired && <span className="text-red-500">*</span>}
//               </label>
//             )}
            
//             <FormControl>
//               <div className="flex flex-wrap gap-2 p-2 rounded min-h-[40px] border border-input bg-transparent">
//                 {tags.map((tag, index) => (
//                   <div
//                     key={index}
//                     className={`flex border border-primary ${
//                       themeMode === "dark" || themeMode === true ? "text-white" : "text-primary"
//                     } items-center text-xs md:text-sm px-2 py-0.5 rounded-full`}
//                   >
//                     {tag}
//                     <button
//                       type="button"
//                       onClick={() => removeTag(index)}
//                       className={`ml-2 focus:outline-0 ${
//                         themeMode === "dark" || themeMode === true ? "text-white" : "text-primary"
//                       }`}
//                       disabled={isDisabled}
//                     >
//                       {!isDisabled && <span className="cursor-pointer">×</span>}
//                     </button>
//                   </div>
//                 ))}
//                 <input
//                   className={`flex-grow text-sm min-w-[100px] bg-transparent focus:outline-none ${
//                     themeMode === "dark" || themeMode === true
//                       ? "placeholder:text-white text-white"
//                       : "text-primary"
//                   }`}
//                   value={inputValue}
//                   disabled={isDisabled}
//                   onChange={(e) => setInputValue(e.target.value)}
//                   onKeyDown={handleKeyDown}
//                   placeholder={placeholder}
//                 />
//               </div>
//             </FormControl>
//             <FormMessage />
//           </FormItem>
//         );
//       }}
//     />
//   );
// };

// export default MultiTagInputSec;