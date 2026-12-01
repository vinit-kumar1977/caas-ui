import React, { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const DynamicResponsiveTabs = ({ tabs, activeTab, baseUrl }) => {
  const navigate = useNavigate();
  const [visibleCount, setVisibleCount] = useState(tabs.length);
  
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const containerWidth = entries[0].contentRect.width;
      
      if (containerWidth === 0) return;

      let count;
      if (containerWidth < 350) {
        count = 1;
      } else if (containerWidth < 520) {
        count = 2;
      } else if (containerWidth < 680) {
        count = 3; 
      } else {
        count = tabs.length;
      }

      setVisibleCount(count);
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [tabs.length]);

  const { visibleTabs, overflowTabs } = useMemo(() => {
    const activeIndex = tabs.findIndex((t) => t.key === activeTab);
    
    if (activeIndex >= visibleCount) {
      const activeTabObj = tabs[activeIndex];
      const fixedTabs = tabs.slice(0, visibleCount - 1);
      
      return {
        visibleTabs: [...fixedTabs, activeTabObj],
        overflowTabs: tabs.filter(t => !fixedTabs.includes(t) && t.key !== activeTabObj.key)
      };
    }

    return {
      visibleTabs: tabs.slice(0, visibleCount),
      overflowTabs: tabs.slice(visibleCount),
    };
  }, [tabs, activeTab, visibleCount]);

  const TabButton = ({ tab }) => {
    const isActive = activeTab === tab.key;
    const Icon = tab.icon;

    return (
      <button
        onClick={() => navigate(`${baseUrl}/${tab.key}`)}
        className={cn(
          "flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition-all relative border-b-2 mb-[-1px] whitespace-nowrap",
          isActive
            ? "border-slate-800 text-slate-800"
            : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 dark:text-zinc-400 dark:hover:text-zinc-200"
        )}
      >
        {Icon && <Icon className="size-4" />}
        <span>{tab.label}</span>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="w-full border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-transparent">
      <div className="flex items-center justify-start">
        <div className="flex items-center overflow-hidden gap-5">
          {visibleTabs.map((tab) => (
            <TabButton key={tab.key} tab={tab} />
          ))}
        </div>

        {overflowTabs.length > 0 && (
          <div className="flex items-center border-b-2 border-transparent mb-[-1px] ml-auto shrink-0 pl-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center bg-slate-100 border border-slate-200 text-slate-700 rounded gap-1 px-3 py-1.5 ms-2 text-[14px] font-medium hover:bg-slate-200 transition-all outline-none h-9">
                  More <ChevronDown className={cn("size-4 transition-transform", "group-data-[state=open]:rotate-180")} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 max-h-[40vh] overflow-y-auto shadow-lg border-zinc-200 dark:border-zinc-800">
                {overflowTabs.map((tab) => (
                  <DropdownMenuItem
                    key={tab.key}
                    onClick={() => navigate(`${baseUrl}/${tab.key}`)}
                    className={cn(
                        "cursor-pointer flex items-center gap-2 py-1 text-[14px] text-slate-600 hover:text-slate-800",
                        activeTab === tab.key && "bg-slate-50 font-semibold text-slate-800"
                    )}
                  >
                    {tab.icon && <tab.icon className="size-4 opacity-70" />}
                    <span className="flex-1">{tab.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </div>
  );
};

export default DynamicResponsiveTabs;