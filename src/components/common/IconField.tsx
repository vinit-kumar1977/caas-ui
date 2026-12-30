import React, { useState, useRef, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import * as LucideIcons from 'lucide-react';
import IconLists from './IconLists';
// const erpIcons = [
//   'LayoutDashboard', 'Users', 'Building2', 'Briefcase', 'Folder', 'FileText',
//   'Settings', 'Box', 'Package', 'ShoppingCart', 'Truck', 'BarChart3',
//   'LineChart', 'PieChart', 'Calendar', 'Clock', 'CreditCard', 'Banknote',
//   'Wallet', 'Receipt', 'Database', 'Server', 'ShieldCheck', 'Lock',
//   'Wrench', 'ClipboardList', 'Contact', 'Headset', 'Mail', 'Bell'
// ];
const erpIcons = IconLists
 
export default function IconField({ name, label, required, placeholder, description }) {
  const { control } = useFormContext();
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const pickerRef = useRef(null);
 
  useEffect(() => {
    function handleClickOutside(event) {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
 
  const filteredIcons = erpIcons.filter(iconName =>
    iconName.toLowerCase().includes(searchTerm.toLowerCase())
  );
 
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const SelectedIcon = field.value ? LucideIcons[field.value] : null;
 
        return (
          <FormItem className="flex flex-col items-start space-y-0.5">
            <label htmlFor={name} className="text-[11px] font-medium text-foreground/90 block">
              {label} {required && <span className="text-destructive">*</span>}
            </label>
           
            <div className="relative" ref={pickerRef}>
              <FormControl>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen((prev) => !prev)}
                  className="w-10 h-10 flex items-center justify-center p-0 rounded bg-muted/20 hover:bg-muted/50 border transition-colors shadow-sm"
                >
                  {SelectedIcon ? (
                    <SelectedIcon className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
                  ) : (
                    <LucideIcons.Box className="h-8 w-8 text-muted-foreground opacity-40" />
                  )}
                </Button>
              </FormControl>
 
              {open && (
                <div className="absolute top-[65px] left-0 z-[9999] w-72 sm:w-80 shadow-xl rounded-lg bg-background border flex flex-col">
                 
                  <div className="p-2 border-b">
                    <input
                    type="text"
                    placeholder="Search icons..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    autoFocus
                  />
                  </div>
 
                  <div className="grid grid-cols-5 gap-2 max-h-[240px] overflow-y-auto p-2 custom-scrollbar">
                    {filteredIcons.map((iconName) => {
                      const IconComponent = LucideIcons[iconName];
                      return (
                        <Button
                          key={iconName}
                          type="button"
                          variant={field.value === iconName ? "default" : "ghost"}
                          className="h-10 w-10 p-0 flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground"
                          onClick={() => {
                            field.onChange(iconName);
                            setOpen(false);
                            setSearchTerm('');
                          }}
                          title={iconName}
                        >
                          <IconComponent className="h-5 w-5" strokeWidth={1.5} />
                        </Button>
                      );
                    })}
                    {filteredIcons.length === 0 && (
                      <p className="col-span-5 text-center text-sm text-muted-foreground py-4">
                        No icons found.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
 
            {/* <p className="text-[13px] text-muted-foreground mt-2">
              {description || "Select a professional icon for this module."}
            </p> */}
           
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
 
 
// import React, { useState, useRef, useEffect } from 'react';
// import { useFormContext } from 'react-hook-form';
// import { FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form';
// import { Button } from '@/components/ui/button';
// import EmojiPicker from 'emoji-picker-react';
// import { Smile } from 'lucide-react';
 
// export default function IconField({ name, label, required, placeholder, description }) {
//   const { control } = useFormContext();
//   const [open, setOpen] = useState(false);
//   const pickerRef = useRef(null);
 
//   useEffect(() => {
//     function handleClickOutside(event) {
//       if (pickerRef.current && !pickerRef.current.contains(event.target)) {
//         setOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);
 
//   return (
//     <FormField
//       control={control}
//       name={name}
//       render={({ field }) => (
//         <FormItem className="flex flex-col relative items-start" ref={pickerRef}>
//           <label htmlFor={name} className="text-sm font-medium text-foreground/90 block mb-1">
//             {label} {required && <span className="text-destructive">*</span>}
//           </label>
         
//           <FormControl>
//             <Button
//               type="button"
//               variant="outline"
//               onClick={() => setOpen((prev) => !prev)}
//               className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center p-0 rounded-xl bg-muted/20 hover:bg-muted/50 border transition-colors shadow-sm"
//             >
//               {field.value ? (
//                 <span className="text-3xl sm:text-4xl leading-none flex items-center justify-center">
//                   {field.value}
//                 </span>
//               ) : (
//                 <Smile className="h-8 w-8 text-muted-foreground opacity-40" />
//               )}
//             </Button>
//           </FormControl>
 
//           <p className="text-[13px] text-muted-foreground mt-2">
//             {description || "Upload an image or pick an emoji. It will show up in your sidebar and notifications."}
//           </p>
 
//           {open && (
//             <div className="absolute top-[90px] sm:top-[105px] left-0 z-[9999] shadow-xl rounded-lg bg-background border">
//               <EmojiPicker
//                 onEmojiClick={(emojiObject) => {
//                   field.onChange(emojiObject.emoji);
//                   setOpen(false);
//                 }}
//                 autoFocusSearch={false}
//                 lazyLoadEmojis={true}
//                 width={320}
//                 height={400}
//               />
//             </div>
//           )}
         
//           <FormMessage />
//         </FormItem>
//       )}
//     />
//   );
// }