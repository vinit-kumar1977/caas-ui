import React from 'react';
import { LogOut } from 'lucide-react';
import { stopViewAs } from '@/lib/viewAsManager';
import { useDispatch, useSelector } from 'react-redux';
import { sessionRestored } from '@/redux/slices/authSlice';

const ViewAsBanner = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user); 
    const isViewingAs = localStorage.getItem('is_viewing_as') === 'true';
    
    if (!isViewingAs) return null;

    const handleExit = () => {
        const originalUser = stopViewAs();
        
        if (originalUser) {
            dispatch(sessionRestored(originalUser));
        }
    };

    return (
        <div className="bg-orange-500 text-white px-4 py-1.5 flex items-center justify-center gap-4 text-sm font-medium z-[100] relative shadow-md">
            <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
                </span>
                You are currently viewing as <span className="font-bold underline tracking-wide">{user?.name || 'Target User'}</span>
            </div>
            
            <button 
                onClick={handleExit}
                className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-xs transition-colors border border-white/40"
            >
                <LogOut size={14} />
                Exit View As
            </button>
        </div>
    );
};

export default ViewAsBanner;