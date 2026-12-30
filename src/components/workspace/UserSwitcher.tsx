import React, { useState, useEffect } from 'react';
import { Check, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveUser } from '@/redux/slices/authSlice';
import { useInfiniteList, INFINITE_SCROLL_CLASS } from '@/hooks/useInfiniteOptions/useInfiniteList';

const UserSwitcher = ({ onSelect }) => {
    const dispatch = useDispatch();
    const { user, activeTenantId, activeUserId } = useSelector((state) => state.auth);
    const [searchTerm, setSearchTerm] = useState('');

    const canLoad = !!user && (!user.isSA || !!activeTenantId);

    const {
        items: users,
        baseItems: baseUsers,
        isBaseFullyLoaded,
        isLoading,
        isTyping,
        isFetchingMore,
        onScroll,
        listRef,
    } = useInfiniteList({
        endpoint: 'users/other-user-access-list',
        listKey: 'otherUserPendingTasks',
        params: { limit: 10 },
        scope: activeTenantId || '',
        enabled: canLoad,
        isOpen: true,
        searchTerm,
    });
    
    const isSearching = !!searchTerm;

    useEffect(() => {
        if (!isLoading && activeUserId && isBaseFullyLoaded && !baseUsers.some((c) => c.id === activeUserId)) {
            dispatch(setActiveUser(null));
        }
    }, [isLoading, isBaseFullyLoaded, baseUsers, activeUserId, dispatch]);

    if (!canLoad) return null;

    const handleSelect = (selectedUser) => {
        dispatch(setActiveUser(selectedUser?.id || null));
        if(onSelect) onSelect();
    };

    const itemClass = (active) =>
        `w-full flex items-center justify-between font-medium px-3 py-2.5 rounded-md text-[13px] transition-colors mb-1 ${
            active ? 'bg-primary/10 text-primary border border-primary/20' : 'hover:bg-slate-50 hover:text-slate-900 text-slate-700 border border-transparent'
        }`;

    const showInitialLoading = users.length === 0 && (isLoading || isTyping);

    return (
        <div className="flex flex-col h-full w-full bg-white pb-4">
            <div className="mb-3">
                <div className="relative flex items-center">
                    <Search className="absolute left-2.5 text-slate-400" size={14} />
                    <input
                        type="text"
                        placeholder="Search User..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-md py-2 pl-8 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow shadow-sm"
                        autoFocus
                    />
                </div>
            </div>

            <div ref={listRef} className={`flex-1 overflow-y-auto pr-1 custom-scrollbar ${INFINITE_SCROLL_CLASS}`} onScroll={onScroll}>
                {!isSearching && (
                    <button key="default-select" onClick={() => handleSelect(null)} className={itemClass(!activeUserId)}>
                        <span className="truncate pr-2">Select Default</span>
                        {!activeUserId && <Check size={16} className="shrink-0 text-primary" />}
                    </button>
                )}
                {showInitialLoading ? (
                    <div className="p-4 text-sm text-center text-slate-500 animate-pulse">
                        {isSearching ? 'Searching...' : 'Loading users...'}
                    </div>
                ) : users.length > 0 ? (
                    <>
                        {users.map(u => (
                            <button key={u.id} onClick={() => handleSelect(u)} className={itemClass(activeUserId === u.id)}>
                                <span className="truncate pr-2">{u.name}</span>
                                {activeUserId === u.id && <Check size={16} className="shrink-0 text-primary" />}
                            </button>
                        ))}
                        {isFetchingMore && (
                            <div className="p-2 text-sm text-center text-slate-500 animate-pulse">Loading more...</div>
                        )}
                    </>
                ) : (
                    <div className="p-4 text-sm text-center text-slate-500">No User found.</div>
                )}
            </div>
        </div>
    );
};

export default UserSwitcher;

// import React, { useState, useRef, useEffect } from 'react';
// import {Check, Search } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import { setActiveUser } from '@/redux/slices/authSlice';
// import { useInfiniteList, INFINITE_SCROLL_CLASS } from '@/hooks/useInfiniteOptions/useInfiniteList';
// import { notify } from '../Notify';

// const UserSwitcher = ({isOpen,setIsOpen}) => {
//     const dispatch = useDispatch();
//     const { user, activeTenantId, activeUserId } = useSelector((state) => state.auth);
//     const [searchTerm, setSearchTerm] = useState('');
//     const dropdownRef = useRef(null);

//     const canLoad = !!user && (!user.isSA || !!activeTenantId);

//     const {
//         items: users,
//         baseItems: baseUsers,
//         isBaseFullyLoaded,
//         isLoading,
//         isTyping,
//         isFetchingMore,
//         onScroll,
//         listRef,
//     } = useInfiniteList({
//         endpoint: 'users/other-user-access-list',
//         listKey: 'otherUserPendingTasks',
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
//     }, []);

//     useEffect(() => {
//         if (!isOpen) setSearchTerm('');
//     }, [isOpen]);

//     // Only clear the active user once every page is loaded and the user is still not in the list
//     useEffect(() => {
//         if (!isLoading && activeUserId && isBaseFullyLoaded && !baseUsers.some((c) => c.id === activeUserId)) {
//             dispatch(setActiveUser(null));
//         }
//     }, [isLoading, isBaseFullyLoaded, baseUsers, activeUserId, dispatch]);

//     if (!canLoad) return null;

//     const activeUser = users.find((c) => c.id === activeUserId);
//     const handleSelect = (user) => {
//         dispatch(setActiveUser(user?.id || null))
//         setIsOpen(false);
//         // notify({type: "success",message: `${user.name} Selected`})
//     };

//     const itemClass = (active) =>
//         `w-full flex items-center justify-between font-semibold px-1.5 py-0.5 rounded text-[11px] transition-colors mb-0.5 ${
//             active ? 'bg-primary/10 text-primary' : 'hover:bg-primary hover:text-white text-slate-700'
//         }`;

//     const showInitialLoading = users.length === 0 && (isLoading || isTyping);

//     return (
//         <div className="relative" ref={dropdownRef}>
//             {isOpen && (
//                 <div className="absolute top-[100%] -right-6 w-60 bg-white border border-slate-200 rounded shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200" style={{marginTop:'16px'}}>
//                     <div className="p-1.5 border-b border-slate-100 bg-slate-50/50">
//                         <div className="relative flex items-center">
//                             <Search className="absolute left-1.5 text-slate-400" size={12} />
//                             <input
//                                 type="text"
//                                 placeholder="Search User..."
//                                 value={searchTerm}
//                                 onChange={(e) => setSearchTerm(e.target.value)}
//                                 className="w-full bg-white border border-slate-200 rounded py-0.5 pl-5 pr-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow"
//                                 autoFocus
//                             />
//                         </div>
//                     </div>

//                     <div ref={listRef} className={`p-0.5 ${INFINITE_SCROLL_CLASS}`} onScroll={onScroll}>
//                         {!isSearching && (
//                             <button key={Math.random()} onClick={() => handleSelect(null)} className={itemClass(!activeUserId)}>
//                                 <span className="truncate pr-2 text-[12px]">Select Default</span>
//                                 {!activeUserId && <Check size={14} className="shrink-0 text-primary" />}
//                             </button>
//                         )}
//                         {showInitialLoading ? (
//                             <div className="p-2 text-xs text-center text-slate-500 animate-pulse">
//                                 {isSearching ? 'Searching...' : 'Loading companies...'}
//                             </div>
//                         ) : users.length > 0 ? (
//                             <>
//                                 {users.map(u => (
//                                     <button key={u.id} onClick={() => handleSelect(u)} className={itemClass(activeUserId === u.id)}>
//                                         <span className="truncate pr-2">{u.name}</span>
//                                         {activeUserId === u.id && <Check size={14} className="shrink-0 text-primary" />}
//                                     </button>
//                                 ))}
//                                 {isFetchingMore && (
//                                     <div className="p-1 text-xs text-center text-slate-500 animate-pulse">Loading more...</div>
//                                 )}
//                             </>
//                         ) : (
//                             <div className="p-2 text-xs text-center text-slate-500">No User found.</div>
//                         )}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default UserSwitcher;