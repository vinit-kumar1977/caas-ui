import Readmore from "@/components/common/Readmore";
import React from "react";
import { ShieldCheck, Layers, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
// StatusCell import karein
import { StatusCell } from "@/components/common/StatusCell";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ActionColumn from "@/components/common/ActionColumn";

// Backend enum for Status
export const PermissionStatus = {
  ACTIVE: "active",
  INACTIVE: "inactive"
};

const MAX_MODULE_CHIPS = 2;
const SCOPE_ORDER = ["all", "company", "own"];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

const formatModuleKey = (key = "") => {
  if (UUID_REGEX.test(key)) return "Form";
  return key
    .split(".")
    .map((part) => part.split(/[_-]+/).filter(Boolean).map(capitalize).join(" "))
    .filter(Boolean)
    .join(" › ");
};

const getPermissionModules = (permission = {}) => {
  const modules = permission.modules && typeof permission.modules === "object" ? permission.modules : {};
  const resources = permission.resources && typeof permission.resources === "object" ? permission.resources : {};
  const keys = [...new Set([...Object.keys(modules), ...Object.keys(resources)])];

  return keys.map((key) => {
    const policy = resources[key] || {};
    const byScope = {};
    let total = 0;

    Object.entries(policy).forEach(([action, rule]) => {
      if (!rule?.allowed) return;
      const scope = (rule.scope || "company").toLowerCase();
      if (!byScope[scope]) byScope[scope] = [];
      byScope[scope].push(action);
      total += 1;
    });

    const scopes = Object.keys(byScope).sort((a, b) => {
      const ia = SCOPE_ORDER.indexOf(a);
      const ib = SCOPE_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    return { key, label: formatModuleKey(key), byScope, scopes, total };
  });
};

const getScopeColor = (scope = "") => {
  const s = scope.toLowerCase();
  if (s === "all") return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
  if (s === "company") return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
  if (s === "own") return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
  return "bg-secondary text-secondary-foreground border-border/50";
};

const ModuleChip = ({ label }) => (
  <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-2 text-xs font-normal text-muted-foreground whitespace-nowrap">
    <Layers className="h-3 w-3 shrink-0 text-primary/60" />
    <span>{label}</span>
  </span>
);

const ModulesCell = ({ permission }) => {
  const modules = getPermissionModules(permission);
  if (modules.length === 0) return <span className="text-muted-foreground">-</span>;
  const visible = modules.slice(0, MAX_MODULE_CHIPS);
  const hidden = modules.slice(MAX_MODULE_CHIPS);

  return (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      {visible.map((m) => <ModuleChip key={m.key} label={m.label} />)}
      {hidden.length > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-md border border-dashed border-primary/40 bg-primary/5 px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              title="View all modules"
            >
              +{hidden.length} more
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-[260px] p-3" align="start" sideOffset={8}>
            <div className="mb-2 border-b pb-2">
              <h4 className="text-sm font-semibold text-foreground">All Modules</h4>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{modules.length} modules in this permission.</p>
            </div>
            <div className="flex max-h-[240px] flex-wrap gap-1.5 overflow-y-auto">
              {modules.map((m) => <ModuleChip key={m.key} label={m.label} />)}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};

const AccessPoliciesPopup = ({ permission }) => {
  const modules = getPermissionModules(permission);
  const totalActions = modules.reduce((sum, m) => sum + m.total, 0);

  if (modules.length === 0) return <span className="text-muted-foreground">-</span>;
  if (totalActions === 0) return <span className="inline-flex items-center rounded-md border border-input bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">View Only</span>;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="flex h-7 items-center gap-1.5 border-dashed border-primary/40 px-3 text-xs text-primary transition-all hover:bg-primary/5 hover:text-primary">
          <Eye className="h-3.5 w-3.5" />
          View Policies
          <span className="ml-0.5 rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold">{totalActions}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="sm:w-[340px] w-[300px] p-0" align="start" sideOffset={8}>
        <div className="border-b px-4 py-3">
          <h4 className="text-sm font-semibold text-foreground">Assigned Policies</h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{modules.length} module{modules.length === 1 ? "" : "s"} · {totalActions} action{totalActions === 1 ? "" : "s"} allowed</p>
        </div>
        <div className="max-h-[340px] divide-y overflow-y-auto">
          {modules.map((module) => (
            <div key={module.key} className="px-4 py-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-semibold text-foreground">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70" />
                  <span className="truncate">{module.label}</span>
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">{module.total > 0 ? `${module.total} action${module.total === 1 ? "" : "s"}` : "View only"}</span>
              </div>
              {module.scopes.length > 0 && (
                <div className="flex flex-col gap-2">
                  {module.scopes.map((scope) => (
                    <div key={scope} className="flex flex-col gap-1">
                      <span className={`w-fit rounded-[4px] border px-1.5 py-[2px] text-[10px] font-bold uppercase tracking-wider shadow-sm ${getScopeColor(scope)}`}>Scope: {scope}</span>
                      <div className="flex flex-wrap gap-1">
                        {module.byScope[scope].map((action) => (
                          <span key={action} className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">{action}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const permissionColumns = (onAction, { canPerformOnRecord } = {}) => [
  {
    accessorKey: "name",
    header: "Permission Name",
    filterFn: true,
    enableSearching: false,
    cell: ({ row }) => (
      <span className="flex items-center gap-1.5 text-muted-foreground whitespace-nowrap">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary/70" />
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "modules",
    header: "Modules",
    filterFn: true,
    enableSorting: false,
    cell: ({ row }) => <ModulesCell permission={row.original} />,
  },
  {
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    filterFn: true,
    cell: ({ row }) => (
      <Readmore text={row.original.description} maxWidth={200} className="text-muted-foreground" />
    ),
  },
  {
    id: "allowedActions",
    header: "Access Policies",
    enableSorting: false,
    cell: ({ row }) => <AccessPoliciesPopup permission={row.original} />,
  },
  StatusCell(onAction, {
    statusEnum: PermissionStatus,
    useToggle: true,
    canPerformOnRecord,
    moduleName: "permission",
  }),
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="permission"
        onAction={onAction}
        canPerformOnRecord={canPerformOnRecord}
        actions={[
          "edit",
          "delete",
        ]}
      />
    ),
  },
];