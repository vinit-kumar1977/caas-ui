import React, { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useInfiniteList, INFINITE_SCROLL_CLASS } from '@/hooks/useInfiniteOptions/useInfiniteList';
import { notify } from '../Notify';
import api from '@/services/api';
import { startViewAs } from '@/lib/viewAsManager';
import { sessionRestored } from '@/redux/slices/authSlice'; 

const UserViewer = ({ onSelect }) => {
    const dispatch = useDispatch();
    const { user, activeTenantId } = useSelector((state) => state.auth);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewingAsId, setViewingAsId] = useState(null);

    const canLoad = !!user;

    const {
        items: users,
        isLoading,
        isTyping,
        isFetchingMore,
        onScroll,
        listRef,
    } = useInfiniteList({
        endpoint: 'users/view-as/targets',
        listKey: 'users',
        params: { limit: 10 },
        scope: activeTenantId || '',
        enabled: canLoad,
        isOpen: true, 
        searchTerm,
    });

    const isSearching = !!searchTerm;

    const handleSelect = async (selectedUser) => {
        if (!selectedUser) {
            setViewingAsId(null);
            if(onSelect) onSelect();
            return;
        }

        try {
            setViewingAsId(selectedUser.id);
            notify({ type: "info", message: `Initiating session for ${selectedUser.name}...` });

            const response = await api.post('/users/view-as/start', { targetUserId: selectedUser.id });
            const { token, target } = response.data.data;

            startViewAs(token, target);
            dispatch(sessionRestored(target));
            
            if(onSelect) onSelect();

        } catch (error) {
            notify({ type: "error", message: `Failed to login as ${selectedUser.name}` });
            setViewingAsId(null);
        }
    };

    const itemClass = (active) =>
        `w-full flex items-center justify-between font-medium px-3 py-2.5 rounded-md text-[13px] transition-colors mb-1 ${
            active ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-slate-50 hover:text-slate-900 text-slate-700 border border-transparent'
        }`;

    const showInitialLoading = users.length === 0 && (isLoading || isTyping);

    if (!canLoad) return null;

    return (
        <div className="flex flex-col h-full w-full bg-white pb-4">
            <div className="mb-3">
                <div className="relative flex items-center">
                    <Search className="absolute left-2.5 text-slate-400" size={14} />
                    <input
                        type="text"
                        placeholder="Search Target to View As..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-md py-2 pl-8 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow shadow-sm"
                        autoFocus
                    />
                </div>
            </div>

            <div ref={listRef} className={`flex-1 overflow-y-auto pr-1 custom-scrollbar ${INFINITE_SCROLL_CLASS}`} onScroll={onScroll}>
                {!isSearching && (
                    <button key="my-account" onClick={() => handleSelect(null)} className={itemClass(!viewingAsId)}>
                        <span className="truncate pr-2">My Account (Default)</span>
                        {!viewingAsId && <Check size={16} className="shrink-0 text-primary" />}
                    </button>
                )}

                {showInitialLoading ? (
                    <div className="p-4 text-sm text-center text-slate-500 animate-pulse">
                        {isSearching ? 'Searching...' : 'Loading users...'}
                    </div>
                ) : users.length > 0 ? (
                    <>
                        {users.map(u => (
                            <button key={u.id} onClick={() => handleSelect(u)} className={itemClass(viewingAsId === u.id)}>
                                <span className="truncate pr-2">{u.name}</span>
                                {viewingAsId === u.id && <Check size={16} className="shrink-0 text-primary" />}
                            </button>
                        ))}
                        {isFetchingMore && (
                            <div className="p-2 text-sm text-center text-slate-500 animate-pulse">Loading more...</div>
                        )}
                    </>
                ) : (
                    <div className="p-4 text-sm text-center text-slate-500">No Target Users found.</div>
                )}
            </div>
        </div>
    );
};

export default UserViewer;

// import React, { useState, useRef, useEffect } from 'react';
// import { Check, Search } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useInfiniteList, INFINITE_SCROLL_CLASS } from '@/hooks/useInfiniteOptions/useInfiniteList';
// import { notify } from '../Notify';
// import api from '@/services/api';
// import { startViewAs } from '@/lib/viewAsManager';
// import { sessionRestored } from '@/redux/slices/authSlice'; // REDUX ACTION IMPORT KAREIN

// const UserViewer = ({ isOpen, setIsOpen }) => {
//     const dispatch = useDispatch();
//     const { user, activeTenantId } = useSelector((state) => state.auth);
//     const [searchTerm, setSearchTerm] = useState('');
//     const dropdownRef = useRef(null);

//     const [viewingAsId, setViewingAsId] = useState(null);

//     const canLoad = !!user;

//     const {
//         items: users,
//         isLoading,
//         isTyping,
//         isFetchingMore,
//         onScroll,
//         listRef,
//     } = useInfiniteList({
//         endpoint: 'users/view-as/targets',
//         listKey: 'users',
//         params: { limit: 10 },
//         scope: activeTenantId || '',
//         enabled: canLoad,
//         isOpen,
//         searchTerm,
//     });

//     const isSearching = !!searchTerm;

//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//                 setIsOpen(false);
//             }
//         };
//         document.addEventListener('mousedown', handleClickOutside);
//         return () => document.removeEventListener('mousedown', handleClickOutside);
//     }, [setIsOpen]);

//     useEffect(() => {
//         if (!isOpen) setSearchTerm('');
//     }, [isOpen]);

//     const handleSelect = async (selectedUser) => {
//         if (!selectedUser) {
//             setViewingAsId(null);
//             setIsOpen(false);
//             return;
//         }

//         try {
//             setViewingAsId(selectedUser.id);
//             notify({ type: "info", message: `Initiating session for ${selectedUser.name}...` });

//             const response = await api.post('/users/view-as/start', { targetUserId: selectedUser.id });

//             const { token, target } = response.data.data;

//             startViewAs(token, target);

//             dispatch(sessionRestored(target));
            
//             setIsOpen(false);

//         } catch (error) {
//             notify({ type: "error", message: `Failed to login as ${selectedUser.name}` });
//             setViewingAsId(null);
//         }
//     };

//     const itemClass = (active) =>
//         `w-full flex items-center justify-between font-semibold px-1.5 py-0.5 rounded text-[11px] transition-colors mb-0.5 ${active ? 'bg-primary/10 text-primary' : 'hover:bg-primary hover:text-white text-slate-700'
//         }`;

//     const showInitialLoading = users.length === 0 && (isLoading || isTyping);

//     if (!canLoad) return null;

//     return (
//         <div className="relative" ref={dropdownRef}>
//             {isOpen && (
//                 <div className="absolute top-[100%] -right-6 w-60 bg-white border border-slate-200 rounded shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200" style={{ marginTop: '16px' }}>
//                     <div className="p-1.5 border-b border-slate-100 bg-slate-50/50">
//                         <div className="relative flex items-center">
//                             <Search className="absolute left-1.5 text-slate-400" size={12} />
//                             <input
//                                 type="text"
//                                 placeholder="Search User to View As..."
//                                 value={searchTerm}
//                                 onChange={(e) => setSearchTerm(e.target.value)}
//                                 className="w-full bg-white border border-slate-200 rounded py-0.5 pl-5 pr-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow"
//                                 autoFocus
//                             />
//                         </div>
//                     </div>

//                     <div ref={listRef} className={`p-0.5 ${INFINITE_SCROLL_CLASS}`} onScroll={onScroll}>
//                         {!isSearching && (
//                             <button key={Math.random()} onClick={() => handleSelect(null)} className={itemClass(!viewingAsId)}>
//                                 <span className="truncate pr-2 text-[12px]">My Account (Default)</span>
//                                 {!viewingAsId && <Check size={14} className="shrink-0 text-primary" />}
//                             </button>
//                         )}

//                         {showInitialLoading ? (
//                             <div className="p-2 text-xs text-center text-slate-500 animate-pulse">
//                                 {isSearching ? 'Searching...' : 'Loading users...'}
//                             </div>
//                         ) : users.length > 0 ? (
//                             <>
//                                 {users.map(u => (
//                                     <button key={u.id} onClick={() => handleSelect(u)} className={itemClass(viewingAsId === u.id)}>
//                                         <span className="truncate pr-2">{u.name}</span>
//                                         {viewingAsId === u.id && <Check size={14} className="shrink-0 text-primary" />}
//                                     </button>
//                                 ))}
//                                 {isFetchingMore && (
//                                     <div className="p-1 text-xs text-center text-slate-500 animate-pulse">Loading more...</div>
//                                 )}
//                             </>
//                         ) : (
//                             <div className="p-2 text-xs text-center text-slate-500">No Target Users found.</div>
//                         )}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default UserViewer;