import {
  Eye,
  Edit,
  Trash2,
  ShieldCheck,
  Settings,
  Lock,
  Boxes,
  Layers3,
} from "lucide-react";

import { Button } from "@/components/ui/button";
const ActionColumn = ({
  record,
  resource,
  onAction,
  canPerformOnRecord,
  actions = [],
}) => {
  const canPerform = (permission) => canPerformOnRecord ? canPerformOnRecord(resource, permission, record) : true;
  const canReadRecord = canPerform("read");
  const canEditRecord = canPerform("update");
  const canDeleteRecord = canPerform("delete");


  const actionMap = {
  detail: {
    icon: Eye,
    permission: canReadRecord,
    title: "Detail",
    action: "detail",
    className: "bg-blue-600 hover:bg-blue-700",
  },
  permissions: {
    icon: ShieldCheck,
    permission: canEditRecord,
    title: "Manage Permissions",
    action: "permissions",
    className: "bg-amber-500 hover:bg-amber-600",
  },
  modules: {
    icon: Boxes,
    permission: canEditRecord,
    title: "Map Modules",
    action: "modules",
    className: "bg-emerald-600 hover:bg-emerald-700",
  },
  features: {
    icon: Layers3,
    permission: canEditRecord,
    title: "Map Features",
    action: "features",
    className: "bg-teal-600 hover:bg-teal-700",
  },
  password: {
    icon: Lock,
    permission: canEditRecord,
    title: "Manage Password",
    action: "password",
    className: "bg-indigo-600 hover:bg-indigo-700",
  },
  setting: {
    icon: Settings,
    permission: canEditRecord,
    title: "Manage Settings",
    action: "setting",
    className: "bg-[#16A34A] hover:bg-[#15803D]",
  },
  edit: {
    icon: Edit,
    permission: canEditRecord,
    title: "Edit",
    action: "edit",
    className: "bg-[#6A00E4] hover:bg-[#5700BD]",
  },
  delete: {
    icon: Trash2,
    permission: canDeleteRecord,
    title: "Delete",
    action: "delete",
    className: "bg-red-600 hover:bg-red-700",
  },
};

  return (
    <div className="flex items-center gap-1">
      {actions.map((actionKey) => {
        const config = actionMap[actionKey];
        if (!config || !config.permission) return null;
        const Icon = config.icon;
        return (
          <Button
            key={actionKey}
            type="button"
            variant="default"
            size="icon"
            className={`h-6 w-6 rounded-full text-white hover:text-white shadow-sm transition-colors ${config.className}`}
            title={config.title}
            // type="button"
            // variant="ghost"
            // size="icon"
            // className={`h-6 w-6 rounded-full ${config.className}`}
            // title={config.title}
            onClick={() => onAction(config.action, record)}
          >
            <Icon className="!h-3 !w-3" />
          </Button>
        );
      })}

      {/* {actions.includes("edit") && !canEditRecord && (
        <span className="ml-1 rounded bg-muted/30 px-1 py-0.5 text-[10px] font-medium italic text-muted-foreground/60">
          View Only
        </span>
      )} */}

    </div>
  );
};

export default ActionColumn;
