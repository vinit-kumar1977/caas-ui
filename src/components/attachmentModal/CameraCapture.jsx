import { useRef, useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { useAttachments } from '@/components/attachmentModal/useAttachments';

export default function CameraCapture({ onBack }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const { addAttachment } = useAttachments();

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err) {
      console.error("Camera error", err);
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [startCamera]);

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        addAttachment(file);
        
        if (stream) stream.getTracks().forEach(track => track.stop());
        onBack(); 
      }
    }, 'image/jpeg');
  };

  return (
    <div className="flex flex-col w-full mt-4">
      <div className="w-full bg-black rounded-lg overflow-hidden flex items-center justify-center h-[300px]">
        <video ref={videoRef} autoPlay playsInline className="h-full object-cover" />
      </div>

      <div className="flex justify-between items-center mt-6">
        <Button variant="secondary" onClick={startCamera} className="bg-[#242424] text-white hover:bg-[#333] border-none">
          Switch Camera
        </Button>
        <Button onClick={takePhoto} className="bg-white text-black hover:bg-gray-200">
          Take Photo
        </Button>
      </div>
    </div>
  );
}