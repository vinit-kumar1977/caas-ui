import React, { useState, useEffect, useMemo, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux"; 
import * as LucideIcons from "lucide-react";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCommon } from "../../context/CommonContext";
import logo from "@/assets/logo.png";
import Profile from "@/pages/auth/Profile";

// import { useFetchModule, useInfiniteFetchModule } from "@/hooks/api";
import useSocketListener from "@/lib/useSocketListener";

import { useQueryClient } from "@tanstack/react-query";
import { useAccess, ACCESS_QUERY_KEY } from "@/hooks/useAccess";
import { menuSections } from "@/routes/menuConfig";
import WorkspaceSwitcher from "../workspace/WorkspaceSwitcher";

const ACCESS_RELATED_ENTITIES = ["permission", "role", "role-permission", "user-group"];

const AppSidebar = () => {
  const {
    isSidebarOpen,
    toggleSidebar,
    isMobileOpen,
    toggleMobile,
  } = useCommon();
  const queryClient = useQueryClient();
  const location = useLocation();
  const [expandedMenu, setExpandedMenu] = useState(null);
  const { isReady: isAccessReady, canForm, canModule } = useAccess();
  
  const user = useSelector((state) => state.auth?.user); 
  const isOwner = Boolean(user?.isOwner);

  useSocketListener("data-change", (payload) => {
    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    if (data && (data.entity === "module" || data.entity === "form")) {
      queryClient.invalidateQueries({ queryKey: ["modules/list"] });
      queryClient.invalidateQueries({ queryKey: ["forms/list"] });
    }
  });

  useSocketListener("data-change", (payload) => {
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;

    if (data && data.entity === "form") {
      queryClient.invalidateQueries({ queryKey: ["modules/list"] });
    }
  });

  useSocketListener("data-change", (payload) => {
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;

    if (data && data.entity === "submodule") {
      queryClient.invalidateQueries({ queryKey: ["submodules"] });
      queryClient.invalidateQueries({ queryKey: ["submodules/list"] });
    }

    if (data && data.entity === "field") {
      queryClient.invalidateQueries({ queryKey: ["fields/list"] });
    }
  });

  useSocketListener("data-change", (payload) => {
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;

    if (data && ACCESS_RELATED_ENTITIES.includes(data.entity)) {
      queryClient.invalidateQueries({ queryKey: [ACCESS_QUERY_KEY] });
    }
  });

  // const {
  //   data: infiniteResponse,
  // } = useInfiniteFetchModule({
  //   module: "modules/list",
  //   params: { limit: 100 },
  //   options: { refetchOnWindowFocus: false }
  // });

  // const moduleList = useMemo(() => {
  //   if (!infiniteResponse?.pages) return [];
  //   return infiniteResponse.pages.flatMap(page => page?.data?.modules || []);
  // }, [infiniteResponse]);


  // const customModules = useMemo(() => {
  //   return moduleList.map((module) => {
  //     const belongsToModule = (form) => form?.moduleId === module.id;
  //     const embeddedForms = (Array.isArray(module.forms) ? module.forms : []).filter(belongsToModule);
      
  //     return { ...module, forms: embeddedForms };
  //   });
  // }, [moduleList]);

  // const { data: subModulesResponse } = useFetchModule(
  //   "submodules",
  //   null,
  //   { limit: 100 },
  //   { refetchOnWindowFocus: false },
  // );

  const visibleMenuSections = !isAccessReady ? [] : menuSections
    .filter(section => {
      if (isOwner && section.title && section.title.toLowerCase().includes("core")) return false;
      return true;
    })
    .map((section) => ({
      ...section,
      items: section.items.flatMap((item) => {
        
        const itemNameSafe = item.name ? item.name.toLowerCase() : "";
        if (isOwner && itemNameSafe.includes("core")) {
          return [];
        }

        if (item.subItems) {
          const subItems = item.subItems.filter((subItem) => canModule(subItem.permissionKey, "read"));
          return subItems.length ? [{ ...item, subItems }] : [];
        }
        return item.alwaysVisible || canModule(item.permissionKey, "read") ? [item] : [];
      }),
  })).filter((section) => section.items.length > 0);

  const prevExpandKeyRef = useRef(null);

  useEffect(() => {
    const expandKey = `${location.pathname}|${isAccessReady}|`;
    if (prevExpandKeyRef.current !== expandKey) {
      prevExpandKeyRef.current = expandKey;
      const allItems = [...(visibleMenuSections[0]?.items || [])];
      let matchedAccordion = null;

      for (const item of allItems) {
        if (item.subItems && item.subItems.length > 0) {
          const isSubItemActive = item.subItems.some(
            (sub) =>
              location.pathname === sub.path ||
              location.pathname.startsWith(`${sub.path}/`),
          );
          if (isSubItemActive) {
            matchedAccordion = item.name;
            break;
          }
        }
      }

      setExpandedMenu(matchedAccordion);
    }
  }, [location.pathname, isAccessReady]);

  const isExpanded = isSidebarOpen || isMobileOpen;

  const handleNavigation = () => {
    if (isMobileOpen) {
      toggleMobile();
    }
  };

  const handleSubMenu = (name) => {
    if (!isExpanded) {
      toggleSidebar();
      setExpandedMenu(name);
      return;
    }
    setExpandedMenu((current) => (current === name ? null : name));
  };

  const renderMenuItem = (item) => {
    const Icon = item.icon;
    const isAccordion = item.subItems !== undefined;
    const hasSubItems = isAccordion && item.subItems.length > 0;
    const itemExpanded = expandedMenu === item.name;

    let iconBgStyle = {};
    let iconColorStyle = {};
    let activeBorderColor = "";

    if (item.custom && item.colorHex) {
      if (itemExpanded || location.pathname.startsWith(`${item.path}/`)) {
        iconBgStyle = {
          backgroundColor: item.colorHex,
          color: "#fff",
          boxShadow: `0 4px 6px -1px ${item.colorHex}40`,
        };
        activeBorderColor = item.colorHex;
      } else {
        iconColorStyle = { color: item.colorHex };
      }
    }

    return (
      <div
        key={item.name}
        className={`relative ${isExpanded ? "w-full" : "flex w-full justify-center"}`}
      >
        {isAccordion ? (
          <>
            <button
              onClick={() => handleSubMenu(item.name)}
              className={`group relative flex items-center transition-all duration-200 
                ${isExpanded ? "min-h-[25px] w-full gap-1 rounded px-2" : "h-6 w-6 shrink-0 justify-center rounded"} 
                ${itemExpanded ? (item.custom ? "" : "bg-primary/10 text-primary") : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
              style={
                itemExpanded && item.custom
                  ? {
                    backgroundColor: `${item.colorHex}15`,
                    color: item.colorHex,
                  }
                  : {}
              }
            >
              {itemExpanded && isExpanded && (
                <span
                  className={`absolute left-0 h-5 w-[3px] rounded-r-full ${item.custom ? "" : "bg-primary"}`}
                  style={
                    item.custom ? { backgroundColor: activeBorderColor } : {}
                  }
                />
              )}

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded transition-all duration-200 
                  ${itemExpanded && !item.custom ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20" : !itemExpanded ? "bg-secondary text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary" : ""}`}
                style={itemExpanded ? iconBgStyle : iconColorStyle}
              >
                <Icon size={11} strokeWidth={itemExpanded ? 2.25 : 1.9} />
              </span>

              {isExpanded && (
                <span
                  style={itemExpanded ? null : iconColorStyle}
                  className="min-w-0 flex-1 truncate text-left text-[10px] font-medium"
                >
                  {item.name}
                </span>
              )}

              {isExpanded && (
                <ChevronRight
                  size={14}
                  className={`shrink-0 text-muted-foreground transition-transform duration-200 ${itemExpanded ? "rotate-90" : ""}`}
                />
              )}
            </button>

            {isExpanded && (
              <div
                className={`grid transition-all duration-300 ease-in-out ${itemExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <div className="overflow-hidden">
                  <div className="mt-0 space-y-1 pl-1">
                    {hasSubItems ? (
                      item.subItems.map((sub, idx) => {
                        if (sub.type === "submodule_header") {
                          const SubHeaderIcon = LucideIcons[sub.icon] || LucideIcons.Folder;
                          return (
                            <div
                              key={`header-${idx}`}
                              className="mt-1 mb-1 py-1 flex items-center gap-1 border-b"
                            >
                              <SubHeaderIcon
                                size={12}
                                className={sub.color ? "opacity-90" : "text-muted-foreground/80"}
                                style={sub.color ? { color: sub.color } : {}}
                              />
                              <span
                                className={`text-[9px] font-semibold tracking-wider ${sub.color ? "opacity-90" : "text-muted-foreground/80"}`}
                                style={sub.color ? { color: sub.color } : {}}
                              >
                                {sub.name}
                              </span>
                            </div>
                          );
                        }

                        if (sub.type === "empty_text") {
                          return (
                            <div
                              key={`empty-${idx}`}
                              className="pl-6 pr-3 py-1.5 flex items-center text-[10.5px] italic text-muted-foreground/50"
                            >
                              {sub.name}
                            </div>
                          );
                        }

                        const isSubActive =
                          location.pathname === sub.path ||
                          location.pathname.startsWith(`${sub.path}/`);
                        const SubIcon = sub.icon || LucideIcons.FileText;
                        return (
                          <NavLink
                            key={`${sub.name}-${idx}`}
                            to={sub.path}
                            onClick={handleNavigation}
                            className={`group flex items-center gap-0.5 rounded py-1 transition-all duration-200 text-[10px] ${sub.isSubmoduleChild ? "pl-2 pr-3" : "px-3"
                              } ${isSubActive
                                ? item.custom
                                  ? ""
                                  : "bg-primary/10 font-medium text-primary"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                              }`}
                            style={
                              isSubActive && item.custom
                                ? {
                                  backgroundColor: `${item.colorHex}15`,
                                  color: item.colorHex,
                                  fontWeight: 500,
                                }
                                : {}
                            }
                          >
                            <SubIcon
                              size={11}
                              strokeWidth={itemExpanded ? 2.25 : 1.9}
                              className="shrink-0"
                            />
                            <span className="truncate font-semibold">{sub.name}</span>
                          </NavLink>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-xs italic text-muted-foreground/70 flex items-center gap-2">
                        <LucideIcons.Info size={13} className="opacity-50" />
                        No forms available
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <NavLink
            to={item.path}
            onClick={handleNavigation}
            className={({ isActive }) => `
              group relative flex items-center transition-all duration-200 
              ${isExpanded ? "min-h-[25px] w-full gap-1 rounded px-2" : "h-6 w-6 shrink-0 justify-center rounded"} 
              ${isActive || location.pathname.startsWith(`${item.path}/`) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            `}
          >
            {() => {
              const isActive =
                location.pathname === item.path ||
                location.pathname.startsWith(`${item.path}/`);
              return (
                <>
                  {isActive && isExpanded && (
                    <span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-primary" />
                  )}

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded transition-all duration-200 
                    ${isActive ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20" : "bg-secondary text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"}`}
                  >
                    <Icon size={11} strokeWidth={isActive ? 2.25 : 1.9} />
                  </span>

                  {isExpanded && (
                    <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                      {item.name}
                    </span>
                  )}
                </>
              );
            }}
          </NavLink>
        )}
      </div>
    );
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-[40] bg-black/40 backdrop-blur-[2px] md:hidden"
          onClick={toggleMobile}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-border bg-card shadow-[6px_0_24px_rgba(0,0,0,0.03)] transition-all duration-300 ease-in-out max-md:w-[280px] ${isMobileOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full"
          } md:relative md:translate-x-0 ${isSidebarOpen ? "md:w-[220px]" : "md:w-[60px]"}`}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          className="absolute -right-3 top-5 z-[60] hidden h-5 w-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-all duration-200 hover:border-primary/30 hover:bg-primary/10 hover:text-primary hover:shadow-md md:flex"
        >
          {isSidebarOpen ? (
            <ChevronLeft size={15} />
          ) : (
            <ChevronRight size={15} />
          )}
        </button>

        <div
          className={`flex h-[40px] shrink-0 items-center border-b border-border transition-all duration-300 ${isExpanded ? "px-3.5" : "justify-center px-0"}`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded border border-border bg-secondary shadow-sm">
            <img
              src={logo}
              alt="Company Logo"
              className="h-full w-full object-contain p-0.5"
            />
          </div>

          <div
            className={`ml-2 min-w-0 overflow-hidden transition-all duration-300 ${isExpanded ? "w-auto opacity-100" : "w-0 opacity-0"}`}
          >
            <p className="truncate text-[11px] text-gray-700 font-semibold leading-none tracking-tight">
              ERP SYSTEM
            </p>
            <p className="mt-0.5 text-[7px] italic font-semibold tracking-[0.16em] text-primary">
                          Customizable Solution asdhkas dasdbkasd
                        </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
          <div className="sm:hidden flex !justify-center mt-2 ">
            <WorkspaceSwitcher styles="w-fit" />
          </div>
          <div className={`py-2 ${isExpanded ? "px-1.5" : "px-0"}`}>
            <div className="space-y-2">

              {visibleMenuSections.map((section) => (
                <div key={section.title}>
                  {isExpanded && (
                    <div className="mb-1 flex items-center justify-between px-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                        {section.title}
                      </span>
                    </div>
                  )}
                  <div
                    className={`${isExpanded ? "space-y-1" : "flex flex-col items-center gap-2"}`}
                  >
                    {section.items.map((item) => renderMenuItem(item))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`shrink-0  ${isExpanded ? "py-0 px-3" : "flex justify-center p-1"}`}
        >
          <Profile isSidebarOpen={isSidebarOpen} isMobileOpen={isMobileOpen} />
        </div>

        <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
      </aside>
    </>
  );
};

export default AppSidebar;
