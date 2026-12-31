import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Search, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useInfiniteList, INFINITE_SCROLL_CLASS } from "@/hooks/useInfiniteOptions/useInfiniteList";
import { useQueryClient } from "@tanstack/react-query";
import { useCreate } from "@/hooks/api";
import { notify } from "@/components/Notify";
import { applyTenantContextSwitch } from "@/lib/applyTenantContextSwitch";

const WorkspaceSwitcher = ({styles="relative"}) => {
  const dispatch = useDispatch();
  const { user, activeTenantId } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const queryClient = useQueryClient();
  const { mutate: switchTenantContext, isPending: isSwitchingContext } = useCreate(
    "/auth/switch-context",
    "tenant-context",
    "Tenant context",
    "Tenant context switched",
    { disableInvalidate: true },
  );

  const {
    items: tenants,
    baseItems: baseTenants,
    isLoading,
    isTyping,
    isFetchingMore,
    onScroll,
    listRef,
  } = useInfiniteList({
    endpoint: "tenants",
    listKey: "tenants",
    params: { limit: 10 },
    enabled: !!user?.isSA,
    isOpen,
    searchTerm,
  });
  const isSearching = !!searchTerm;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) setSearchTerm("");
  }, [isOpen]);

  if (!user?.isSA) return null;

  const handleSelect = (tenantId) => {
    if (isSwitchingContext) return;
    if (tenantId === activeTenantId) {
      setIsOpen(false);
      return;
    }

    switchTenantContext(
      { body: { tenantId } },
      {
        onSuccess: (response) => {
          try {
            const context = applyTenantContextSwitch(response, dispatch);
            if (context.tenantId !== tenantId) {
              notify.error("The server returned a different tenant context.");
            }
            setIsOpen(false);
            queryClient.resetQueries();
          } catch (error) {
            notify.error(error instanceof Error ? error.message : "Failed to apply the tenant context");
          }
        },
      },
    );
  };

  const activeTenant =
    baseTenants.find((t) => t.id === activeTenantId) ||
    tenants.find((t) => t.id === activeTenantId);
  let storedName = null;
  try { storedName = localStorage.getItem("activeTenantName"); } catch { /* ignore */ }
  const activeTenantName = activeTenant?.name || (activeTenantId ? storedName : null);

  const showInitialLoading = tenants.length === 0 && (isLoading || isTyping);

  return (
    <div className={styles} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-0 px-0 py-0 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:border-slate-300 transition-all shadow-sm"
        title={activeTenantName || "Global Workspace"}
      >
        <div className="w-5 h-5 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <User size={12} />
        </div>

        <div className="flex flex-col items-start max-w-[140px] sm:max-w-[220px]">
          <span className="text-[10px] font-semibold text-slate-800 truncate w-full leading-tight">
            {activeTenantName || (activeTenantId ? "Loading..." : "Global Admin")}
          </span>
        </div>

        <ChevronDown
          size={12}
          className={`text-slate-500 shrink-0 ml-1 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="fixed left-2 right-2 top-12 sm:absolute sm:left-auto sm:right-0 sm:top-[110%] sm:w-72 bg-white border border-slate-200 rounded shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-2 border-b border-slate-100 bg-slate-50/50">
            <div className="relative flex items-center">
              <Search className="absolute left-1 text-slate-400" size={12} />
              <input
                type="text"
                placeholder="Search Tenant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded py-0 pl-5 pr-3 text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-shadow"
                autoFocus
              />
            </div>
          </div>

          <div ref={listRef} className={INFINITE_SCROLL_CLASS} onScroll={onScroll}>
            {!searchTerm && (
              <>
                <button
                  type="button"
                  onClick={() => handleSelect(null)}
                  disabled={isSwitchingContext}
                  className={`w-full flex items-center justify-between px-1.5 py-0.5 rounded text-[12px] transition-colors ${!activeTenantId ? "bg-primary/10 text-primary font-semibold" : "hover:bg-slate-50 text-slate-700"}`}
                >
                  <span>Global Admin (All)</span>
                  {!activeTenantId && (
                    <Check size={12} className="text-primary" />
                  )}
                </button>
              </>
            )}
            <div className=" border-b border-slate-100" />
            {showInitialLoading ? (
              <div className="p-2 text-xs text-center text-slate-500 animate-pulse">
                {isSearching ? "Searching..." : "Loading workspaces..."}
              </div>
            ) : tenants.length > 0 ? (
              <>
                {tenants.map((tenant) => (
                  <button
                    key={tenant.id}
                    type="button"
                    onClick={() => handleSelect(tenant.id)}
                    disabled={isSwitchingContext || tenant.status !== "active"}
                    className={`w-full flex items-center justify-between px-2 py-1 rounded text-[13px] transition-colors mb-0.5 ${activeTenantId === tenant.id ? "bg-primary/10 text-primary font-semibold" : "hover:bg-slate-50 text-slate-700"}`}
                  >
                    <span className="truncate pr-2">{tenant.name}</span>
                    {activeTenantId === tenant.id && (
                      <Check size={12} className="shrink-0 text-primary" />
                    )}
                  </button>
                ))}
                {isFetchingMore && (
                  <div className="p-1 text-xs text-center text-slate-500 animate-pulse">
                    Loading more...
                  </div>
                )}
              </>
            ) : (
              <div className="p-2 text-xs text-center text-slate-500">
                No workspace found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspaceSwitcher;