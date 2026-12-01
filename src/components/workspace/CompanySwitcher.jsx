import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, Building2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveCompany, setActiveCompanyCode } from '@/redux/slices/authSlice';
import { useInfiniteList, INFINITE_SCROLL_CLASS } from '@/hooks/useInfiniteOptions/useInfiniteList';

const CompanySwitcher = () => {
    const dispatch = useDispatch();
    const { user, activeTenantId, activeCompanyId } = useSelector((state) => state.auth);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCompany, setSelectedCompany] = useState(null);
    const dropdownRef = useRef(null);

    const canLoad = !!user && (!user.isSA || !!activeTenantId);

    const {
        items,
        baseItems,
        isBaseFullyLoaded,
        isLoading,
        isTyping,
        isFetchingMore,
        onScroll,
        listRef,
    } = useInfiniteList({
        endpoint: 'companies/list',
        listKey: 'companies',
        params: { limit: 10, tenantId: activeTenantId },
        scope: activeTenantId || '',
        enabled: canLoad,
        isOpen,
        searchTerm,
    });

    const isSearching = !!searchTerm;
    const loadingMore = isFetchingMore;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isOpen) setSearchTerm('');
    }, [isOpen]);

    useEffect(() => {
        if (
            !isLoading &&
            activeCompanyId &&
            isBaseFullyLoaded &&
            !baseItems.some((c) => c.id === activeCompanyId)
        ) {
            setSelectedCompany(null);
            dispatch(setActiveCompany(null));
        }
    }, [isLoading, isBaseFullyLoaded, baseItems, activeCompanyId, dispatch]);

    // share the selected company's code (the list already returns it) so e.g. sequence prefixes can use it
    useEffect(() => {
        const found =
            baseItems.find((c) => c.id === activeCompanyId) ||
            items.find((c) => c.id === activeCompanyId) ||
            (selectedCompany?.id === activeCompanyId ? selectedCompany : null);
        if (activeCompanyId && found?.code) dispatch(setActiveCompanyCode(found.code));
    }, [activeCompanyId, baseItems, items, selectedCompany, dispatch]);

    if (!canLoad) return null;

    const activeCompany =
        baseItems.find((c) => c.id === activeCompanyId) ||
        items.find((c) => c.id === activeCompanyId) ||
        (selectedCompany?.id === activeCompanyId ? selectedCompany : null);

    const handleSelect = (company) => {
        setSelectedCompany(company);
        dispatch(setActiveCompany(company ? company.id : null));
        if (company?.code) dispatch(setActiveCompanyCode(company.code));
        setIsOpen(false);
    };

    const itemClass = (active) =>
        `w-full flex items-center justify-between px-3 py-0.5 rounded text-[12px] transition-colors mb-0.5 ${
            active ? 'bg-accent text-primary font-semibold' : 'hover:bg-slate-50 text-slate-700'
        }`;

    const showInitialLoading = items.length === 0 && (isLoading || isTyping);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-0.5 px-0 py-0 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:border-slate-300 transition-all shadow-sm"
                title={activeCompany ? activeCompany.name : 'All companies'}
            >
                <div className="w-5 h-5 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Building2 size={12} />
                </div>
                <div className="flex flex-col items-start max-w-[120px] sm:max-w-[160px]">
                    <span className="text-[10px] font-semibold text-slate-800 truncate w-full leading-none">
                        {activeCompany ? activeCompany.name : 'All Companies'}
                    </span>
                </div>
                <ChevronDown size={12} className={`text-slate-500 shrink-0 mr-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-[110%] sm:right-0 max-sm:-left-8 w-60 bg-white border border-slate-200 rounded shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-2 border-b border-slate-100 bg-slate-50/50">
                        <div className="relative flex items-center">
                            <Search className="absolute left-1 text-slate-400" size={12} />
                            <input
                                type="text"
                                placeholder="Search company..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded py-0 pl-5 pr-3 text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow"
                                autoFocus
                            />
                        </div>
                    </div>

                    <div ref={listRef} className={`p-1.5 ${INFINITE_SCROLL_CLASS}`} onScroll={onScroll}>
                        {!isSearching && (
                            <button onClick={() => handleSelect(null)} className={itemClass(!activeCompanyId)}>
                                <span>All Companies</span>
                                {!activeCompanyId && <Check size={12} className="text-primary" />}
                            </button>
                        )}

                        {showInitialLoading ? (
                            <div className="p-2 text-xs text-center text-slate-500 animate-pulse">
                                {isSearching ? 'Searching...' : 'Loading companies...'}
                            </div>
                        ) : items.length > 0 ? (
                            <>
                                {items.map((company) => (
                                    <button key={company.id} onClick={() => handleSelect(company)} className={itemClass(activeCompanyId === company.id)}>
                                        <span className="truncate pr-2">{company.name}</span>
                                        {activeCompanyId === company.id && <Check size={16} className="shrink-0 text-primary" />}
                                    </button>
                                ))}
                                {loadingMore && (
                                    <div className="p-1 text-xs text-center text-slate-500 animate-pulse">Loading more...</div>
                                )}
                            </>
                        ) : (
                            <div className="p-1 text-xs text-center text-slate-500">No company found.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanySwitcher;