import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function LinkAttachment({ onBack }) {
  const [link, setLink] = useState('');

  return (
    <div className="flex flex-col mt-2">
      <button onClick={onBack} className="flex items-center gap-2 mb-6 text-sm text-gray-300 hover:text-white transition-colors w-fit">
        <ArrowLeft size={16} /> Back to upload files
      </button>
      
      <Input 
        type="url" 
        placeholder="Attach a web link" 
        value={link}
        onChange={(e) => setLink(e.target.value)}
        className="bg-[#242424] border-transparent text-white placeholder:text-gray-500 h-11 focus-visible:ring-1 focus-visible:ring-gray-500"
      />

      <div className="flex justify-end gap-3 mt-10">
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