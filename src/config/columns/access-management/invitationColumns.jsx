import React from "react";
import { RotateCw, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  expired: "bg-orange-50 text-orange-600 border-orange-200",
  revoked: "bg-red-100 text-red-700 border-red-200",
};

export const getEffectiveStatus = (inv) => {
  if (inv?.status === "pending" && inv.expiresAt && new Date(inv.expiresAt).getTime() < Date.now()) {
    return "expired";
  }
  return inv?.status || "pending";
};

export const fmt = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "-";

export const mapInvitationRecord = (inv = {}, roleMap = {}) => ({
  ...inv,
  effectiveStatus: getEffectiveStatus(inv),
  roleName: (inv.roleId && roleMap[inv.roleId]) || (inv.roleId ? "Unknown role" : "-"),
});

export const invitationColumns = (onAction, { canManage = true, canPerformOnRecord } = {}) => [
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => {
      const s = row.original.effectiveStatus;

      const canUpdateRecord = canPerformOnRecord ? canPerformOnRecord('invitations', 'update', row.original) : canManage;
      const canDeleteRecord = canPerformOnRecord ? canPerformOnRecord('invitations', 'delete', row.original) : canManage;

      const canResend = canUpdateRecord && s !== "accepted";
      const canRevoke = canDeleteRecord && s === "pending";

      return (
        <div className="flex items-center gap-1">
           {canUpdateRecord || canDeleteRecord ? (
              <>
                 <Button
                    variant="ghost" size="icon" disabled={!canResend}
                    className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
                    title={canResend ? "Resend invitation" : "Already accepted"}
                    onClick={() => onAction("resend", row.original)}
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" disabled={!canRevoke}
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full"
                    title={canRevoke ? "Revoke invitation" : "Only pending invitations can be revoked"}
                    onClick={() => onAction("revoke", row.original)}
                  >
                    <Ban className="h-4 w-4" />
                  </Button>
              </>
           ) : (
                <span className="text-[10px] font-medium text-muted-foreground/60 italic px-1 bg-muted/30 rounded py-0.5 ml-1">
                   View Only
                </span>
           )}
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <span className="font-semibold text-foreground">{row.original.email}</span>,
  },
  {
    accessorKey: "roleName",
    header: "Role",
    enableSorting: false,
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.roleName}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const s = row.original.effectiveStatus;
      return (
        <Badge variant="outline" className={`${STATUS_STYLES[s] || ""} px-2.5 py-0.5 rounded-full font-semibold capitalize`}>
          {s}
        </Badge>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Invited On",
    cell: ({ row }) => <span className="text-muted-foreground">{fmt(row.original.createdAt)}</span>,
  },
  {
    accessorKey: "expiresAt",
    header: "Expires",
    cell: ({ row }) => <span className="text-muted-foreground">{fmt(row.original.expiresAt)}</span>,
  },
  {
    accessorKey: "acceptedAt",
    header: "Accepted On",
    enableSorting: false,
    cell: ({ row }) => <span className="text-muted-foreground">{fmt(row.original.acceptedAt)}</span>,
  },
];