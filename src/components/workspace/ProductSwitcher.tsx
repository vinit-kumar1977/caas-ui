
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Check,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  useInfiniteList,
  INFINITE_SCROLL_CLASS,
} from "@/hooks/useInfiniteOptions/useInfiniteList";
import { useQueryClient } from "@tanstack/react-query";
import { PiDotsNineBold } from "react-icons/pi";
import { useCreate } from "@/hooks/api";
import { notify } from "@/components/Notify";
import { applyTenantContextSwitch } from "@/lib/applyTenantContextSwitch";

const COLORS = [
  "bg-purple-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-indigo-500",
  "bg-pink-500",
];

const ProductSwitcher = ({ styles = "relative" }) => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { mutate: switchTenantContext, isPending: isSwitchingContext } = useCreate(
    "/auth/switch-context",
    "tenant-context",
    "Tenant context",
    "Tenant context switched",
    { disableInvalidate: true },
  );

  const { user, activeTenantId } = useSelector((state) => state.auth);

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const dropdownRef = useRef(null);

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
    searchTerm: "",
  });

  // Initialize favorites from storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("tenantFavorites");

      if (stored) {
        setFavoriteIds(JSON.parse(stored));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Populate default favorites when no saved favorites exist
  useEffect(() => {
    if (!tenants.length) return;

    try {
      const stored = localStorage.getItem("tenantFavorites");

      if (!stored) {
        const defaults = tenants.slice(0, 3).map((t) => t.id);
        setFavoriteIds(defaults);
        localStorage.setItem("tenantFavorites", JSON.stringify(defaults));
      }
    } catch {
      // Ignore storage errors
    }
  }, [tenants]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setIsEditing(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const otherTenants = useMemo(
    () => tenants.filter((t) => !favoriteIds.includes(t.id)),
    [tenants, favoriteIds]
  );

  const toggleFavorite = (tenantId) => {
    const updated = favoriteIds.includes(tenantId)
      ? favoriteIds.filter((id) => id !== tenantId)
      : [...favoriteIds, tenantId];

    setFavoriteIds(updated);

  };

  const handleSelect = (tenantId) => {
    if (isSwitchingContext || tenantId === activeTenantId) {
      setIsOpen(false);
      setIsEditing(false);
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
            setIsEditing(false);
            queryClient.resetQueries();
          } catch (error) {
            notify.error(error instanceof Error ? error.message : "Failed to apply the tenant context");
          }
        },
      },
    );
  };

  const activeTenant =
    baseTenants?.find((t) => t.id === activeTenantId) ||
    tenants?.find((t) => t.id === activeTenantId);

  if (!user?.isSA) return null;

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  const getColor = (index) => COLORS[index % COLORS.length];

  const TenantTile = ({ tenant, index }) => {
    const isActive = activeTenantId === tenant.id;

    return (
      <div
        className="relative rounded transition-all duration-200"
      >
        <button
          type="button"
          onClick={() =>
            isEditing
              ? toggleFavorite(tenant.id)
              : handleSelect(tenant.id)
          }
          disabled={!isEditing && (isSwitchingContext || tenant.status !== "active")}
          title={tenant.name}
          className="flex w-full flex-col items-center justify-center p-0.5"
        >
          <div
            className={`relative flex h-12 w-12 items-center justify-center rounded text-white shadow-sm ${getColor(
              index
            )}`}
          >
            <span className="text-[20px] font-semibold">
              {getInitials(tenant.name)}
            </span>

            {isActive && !isEditing && (
              <span className="absolute -right-1.5 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-green-500 shadow">
                <Check size={10} className="text-white font-semibold" />
              </span>
            )}
          </div>

          <span className="mt-0 w-full text-center px-1 text-[8px] font-semibold text-slate-700">
            <span className="block truncate">{tenant.name}</span>
          </span>
        </button>
      </div>
    );
  };

  const showInitialLoading =
    tenants.length === 0 && (isLoading || isTyping);

  return (
    <div className={styles} ref={dropdownRef}>
      {/* Launcher button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex p-1 bg-muted border border-border rounded shadow-sm text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-accent transition-all"
        title={activeTenant?.name || "Workspace launcher"}
        aria-label="Open workspace launcher"
      >
        <PiDotsNineBold className="h-3 w-3" />
      </button>

      {isOpen && (
        <div
          className="fixed -right-0 top-10 z-[1000] w-[min(200px,calc(100vw-16px))]
          overflow-hidden rounded border border-slate-200 bg-[#e9eff8]
          shadow-2xl animate-in fade-in zoom-in-95 duration-200
          sm:absolute sm:right-0 sm:top-[110%] sm:w-[200px]"
        >

          {/* All workspaces */}
          <div className="pb-2 pt-1">
            <div className="mb-0 flex border-b items-center justify-between">
              <h6 className="text-[10px] px-1.5 font-medium text-slate-600 sm:px-1.5">
                All workspaces
              </h6>

              <span className="text-[8px] font-semibold text-slate-500 px-1.5 sm:px-1.5">
                {tenants.length} loaded
              </span>
            </div>

            <div
              ref={listRef}
              onScroll={onScroll}
              className={`${INFINITE_SCROLL_CLASS} max-h-[250px] mt-1 pt-2 overflow-y-auto`}
            >
              {otherTenants.length > 0 && (
                <div className="grid grid-cols-3 p-0.5 gap-0 sm:gap-1">
                  {otherTenants.map((tenant) => (
                    <TenantTile
                      key={tenant.id}
                      tenant={tenant}
                      index={tenants.findIndex((t) => t.id === tenant.id)}
                    />
                  ))}
                </div>
              )}

              {isFetchingMore && (
                <div className="py-1 text-center text-[10px] text-slate-500">
                  Loading...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSwitcher;
