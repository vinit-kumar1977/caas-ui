// import React, { useEffect, useRef, useState } from "react";
// import { useFormContext, useWatch } from "react-hook-form";
// import { Upload, Trash2 } from "lucide-react"; 

// import {
//   FormControl,
//   FormField,
//   FormItem,
//   FormMessage,
// } from "@/components/ui/form";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";

// const AvatarUpload = ({ name, fallbackText = "SY", avatarStyle='h-20 w-20' }) => {
//   const { control } = useFormContext();
//   const fileRef = useRef(null);
//   const [preview, setPreview] = useState("");

//   const watchedValue = useWatch({
//     control,
//     name,
//   });

//   const handleFileChange = (e, onChange) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setPreview(reader.result);
//       };
//       reader.readAsDataURL(file);

//       onChange(file);
//     }
//   };


//   const handleRemove = (onChange) => {
//     setPreview(""); 
//     if (fileRef.current) {
//       fileRef.current.value = ""; 
//     }
//     onChange(""); 
//   };

//   useEffect(() => {
//     if (typeof watchedValue === 'string' && watchedValue.startsWith('http')) {
//       setPreview(watchedValue);
//     } else if (!watchedValue) {
//       setPreview("");
//     }
//   }, [watchedValue]);

//   return (
//     <FormField
//       control={control}
//       name={name}
//       render={({ field: { onChange, value, ...field } }) => {
//         const hasImage = preview || (typeof value === 'string' && value);

//         return (
//           <FormItem>
//             <div className="flex items-center flex-wrap gap-x-6 mb-4">
//               <Avatar className={`${avatarStyle} border`}>
//                 <AvatarImage src={preview || (typeof value === 'string' ? value : "")} />
//                 <AvatarFallback className="bg-muted text-lg font-semibold">
//                   {fallbackText}
//                 </AvatarFallback>
//               </Avatar>

//               <div>
//                 <FormControl>
//                   <input
//                     type="file"
//                     accept="image/jpeg,image/png,image/gif"
//                     className="hidden"
//                     ref={fileRef}
//                     onChange={(e) => handleFileChange(e, onChange)}
//                     onBlur={field.onBlur}
//                     name={field?.name}
//                   />
//                 </FormControl>

//                 <div className="flex flex-wrap items-center gap-2 mb-2">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     size="sm"
//                     className="h-9 border-input hover:bg-accent"
//                     onClick={() => fileRef.current?.click()}
//                   >
//                     <Upload className="h-4 w-4 mr-2" />
//                     Upload Profile
//                   </Button>

//                   {hasImage && (
//                     <Button
//                       type="button"
//                       variant="destructive"
//                       size="sm"
//                       className="h-9"
//                       onClick={() => handleRemove(onChange)}
//                     >
//                       <Trash2 className="h-4 w-4" />
                    
//                     </Button>
//                   )}
//                 </div>

//                 <p className="text-[11px] text-muted-foreground uppercase tracking-tight">
//                   JPG / PNG / GIF (max 1MB)
//                 </p>
//               </div>
//             </div>
//             <FormMessage />
//           </FormItem>
//         );
//       }}
//     />
//   );
// };

// export default AvatarUpload;

import React, { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Upload, Trash2 } from "lucide-react"; 

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AUTH_BASE_URL } from "@/lib/utils";

const AvatarUpload = ({ name, fallbackText = "SY", avatarStyle='h-20 w-20' }) => {
  const { control } = useFormContext();
  const fileRef = useRef(null);
  const [preview, setPreview] = useState("");

  const watchedValue = useWatch({
    control,
    name,
  });

  const handleFileChange = (e, onChange) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);

      onChange(file);
    }
  };


  const handleRemove = (onChange) => {
    setPreview(""); 
    if (fileRef.current) {
      fileRef.current.value = ""; 
    }
    onChange(""); 
  };

  // 👇 Yeh naya useEffect hai jo /uploads wali link ko sahi se handle karega
  useEffect(() => {
    if (typeof watchedValue === 'string' && watchedValue !== "") {
      if (watchedValue.startsWith('http')) {
        setPreview(watchedValue);
      } else {
        const envBaseUrl = AUTH_BASE_URL()+'/api/v1';
        const serverUrl = envBaseUrl.split('/api')[0];
        const cleanPath = watchedValue.startsWith('/') ? watchedValue : `/${watchedValue}`;
        setPreview(`${serverUrl}${cleanPath}`);
      }
    } else if (!watchedValue) {
      setPreview("");
    }
  }, [watchedValue]);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field: { onChange, value, ...field } }) => {
        // hasImage check mein bhi updated logic dala hai
        const hasImage = preview || (typeof value === 'string' && value !== "");

        return (
          <FormItem>
            <div className="flex items-center flex-wrap gap-x-6 mb-4">
              <Avatar className={`${avatarStyle} border`}>
                {/* 👇 Yahan preview use kiya hai */}
                <AvatarImage src={preview} className="object-cover" />
                <AvatarFallback className="bg-muted text-lg font-semibold">
                  {fallbackText}
                </AvatarFallback>
              </Avatar>

              <div>
                <FormControl>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif"
                    className="hidden"
                    ref={fileRef}
                    onChange={(e) => handleFileChange(e, onChange)}
                    onBlur={field.onBlur}
                    name={field?.name}
                  />
                </FormControl>

                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 border-input hover:bg-accent"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Profile
                  </Button>

                  {hasImage && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="h-9"
                      onClick={() => handleRemove(onChange)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <p className="text-[11px] text-muted-foreground uppercase tracking-tight">
                  JPG / PNG / GIF (max 1MB)
                </p>
              </div>
            </div>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default AvatarUpload;