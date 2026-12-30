import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Folder } from "lucide-react";

export default function LibraryPicker({ onBack }) {
  const [search, setSearch] = useState('');

  return (
    <div className="flex flex-col mt-2">
      <button onClick={onBack} className="flex items-center gap-2 mb-6 text-sm text-gray-300 hover:text-white transition-colors w-fit">
        <ArrowLeft size={16} /> Back to upload files
      </button>
      
      <Input 
        type="text" 
        placeholder="Search by filename or extension" 
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="bg-[#242424] border-transparent text-white placeholder:text-gray-500 h-11 mb-6 focus-visible:ring-1 focus-visible:ring-gray-500"
      />

      <div className="flex flex-col min-h-[150px]">
        <div className="flex items-center gap-3 text-sm text-gray-200 py-2 px-1 hover:bg-[#2a2a2a] rounded cursor-pointer transition-colors w-fit">
          <Folder size={18} fill="currentColor" className="text-gray-300" />
          <span className="font-medium">Home</span>
        </div>
        
        <div className="ml-5 flex items-center gap-3 text-sm text-gray-300 py-2 px-1 hover:bg-[#2a2a2a] rounded cursor-pointer transition-colors w-fit mt-1">
          <Folder size={18} fill="currentColor" className="text-gray-400" />
          <span>Attachments</span>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <Button className="bg-[#242424] text-white hover:bg-[#333] border-none shadow-none">
          Set all private
        </Button>
        <Button className="bg-white text-black hover:bg-gray-200">
          Upload
        </Button>
      </div>
    </div>
  );
}