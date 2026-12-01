import React from "react";
import { Edit, Eye, Lock, Trash2, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AUTH_BASE_URL } from "@/lib/utils";
import { StatusCell, UserStatus } from "@/components/common/StatusCell";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import CopyData from "@/components/common/CopyData";
import ActionColumn from "@/components/common/ActionColumn";

export const mapUserRecord = (user = {}) => ({
  ...user,
  id: user.id || user._id || user.userId,
  name:
    user.name ||
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    "-",
  username: user.username || user.userName || "-",
  email: user.email || user.emailAddress || "-",
  phone: user.phone || user.phoneNumber || user.mobile || "-",
  profile:
    user.profile || user.profilePicture || user.avatar || user.avatarUrl || null,
  status:
    user.status ||
    (typeof user.isActive === "boolean"
      ? user.isActive
        ? "active"
        : "inactive"
      : "inactive"),
});

const RolesPopup = ({ roles }) => {
  if (!roles || roles.length === 0) {
    return <span className="text-sm text-muted-foreground italic text-xs">No role</span>;
  }

  const totalRoles = roles.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex h-7 items-center gap-1.5 border-dashed border-primary/40 px-3 text-xs text-primary transition-all hover:bg-primary/5 hover:text-primary"
        >
          <UserCog className="h-3.5 w-3.5" />
          View Roles
          <span className="ml-0.5 rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold">
            {totalRoles}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] p-3" align="start" sideOffset={8}>
        <div className="mb-2 border-b pb-2">
          <h4 className="text-sm font-semibold text-foreground">Assigned Roles</h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {totalRoles} role{totalRoles === 1 ? "" : "s"} assigned to this user.
          </p>
        </div>
        <div className="flex max-h-[240px] flex-wrap gap-1.5 overflow-y-auto">
          {roles.map((r, index) => (
            <span
              key={r.id || index}
              className="inline-flex items-center rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary shadow-sm whitespace-nowrap"
            >
              {r.name}
            </span>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const userColumns = (onAction, { canPerformOnRecord } = {}) => [
  // {
  //   id: "actions",
  //   header: "Actions",
  //   enableSorting: false,
  //   cell: ({ row }) => {
  //     const canReadRecord = canPerformOnRecord
  //       ? canPerformOnRecord("user", "read", row.original)
  //       : true;
  //     const canEditRecord = canPerformOnRecord
  //       ? canPerformOnRecord("user", "update", row.original)
  //       : true;
  //     const canDeleteRecord = canPerformOnRecord
  //       ? canPerformOnRecord("user", "delete", row.original)
  //       : true;

  //     return (
  //       <div className="flex items-center gap-1">
  //         {canReadRecord && (
  //           <Button
  //             variant="ghost"
  //             size="icon"
  //             className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
  //             title="Detail"
  //             asChild
  //           >
  //             <Link to={`/users/${row.original.id}`}>
  //               <Eye className="h-4 w-4" />
  //             </Link>
  //           </Button>
  //         )}

  //         {canEditRecord ? (
  //           <>
  //             <Button
  //               variant="ghost"
  //               size="icon"
  //               className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10 rounded-full"
  //               onClick={() => onAction("edit", row.original)}
  //               title="Edit"
  //             >
  //               <Edit className="h-4 w-4" />
  //             </Button>
  //             <Button
  //               variant="ghost"
  //               size="icon"
  //               className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-100 rounded-full"
  //               onClick={() => onAction("password", row.original)}
  //               title="Change Password"
  //             >
  //               <Lock className="h-4 w-4" />
  //             </Button>
  //           </>
  //         ) : (
  //           <span className="text-[10px] font-medium text-muted-foreground/60 italic px-1 bg-muted/30 rounded py-0.5 ml-1">
  //             View Only
  //           </span>
  //         )}

  //         {canDeleteRecord && (
  //           <Button
  //             variant="ghost"
  //             size="icon"
  //             className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full"
  //             onClick={() => onAction("delete", row.original)}
  //             title="Delete"
  //           >
  //             <Trash2 className="h-4 w-4" />
  //           </Button>
  //         )}
  //       </div>
  //     );
  //   },
  // },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <ActionColumn
        record={row.original}
        resource="user"
        onAction={onAction}
        canPerformOnRecord={canPerformOnRecord}
        actions={[
          "detail",
          "edit",
          "password",
          "delete",
        ]}
      />
    ),
  },
  {
    accessorKey: "name",
    header: "Full Name",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <span className="text-muted-foreground whitespace-nowrap">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "profile",
    enableSorting: false,
    header: "Profile",
    cell: ({ row }) => {
      let profileUrl = row.original.profile;
      const BACKEND_BASE_URL = AUTH_BASE_URL() + "/api/v1";

      if (typeof profileUrl !== "string") {
        profileUrl = null;
      }

      if (profileUrl && !profileUrl.startsWith("http")) {
        const serverUrl = BACKEND_BASE_URL.replace("/api/v1", "");
        profileUrl = `${serverUrl}${profileUrl}`;
      }

      const userName = row.original.name || "NA";
      const fallbackText = userName.charAt(0).toUpperCase();

      return (
        <Avatar className="h-7 w-7 border shadow-sm">
          {profileUrl && (
            <AvatarImage
              src={profileUrl}
              alt={userName}
              className="object-cover"
            />
          )}
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
            {fallbackText}
          </AvatarFallback>
        </Avatar>
      );
    },
  },
  {
    accessorKey: "username",
    header: "UserID",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.username}>
        <span className="text-muted-foreground whitespace-nowrap">{row.original.username}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    enableSearching: true,
    filterFn: true,
    cell: ({ row }) => (
      <CopyData text={row.original.email}>
        <span className="text-muted-foreground whitespace-nowrap">{row.original.email}</span>
      </CopyData>
    ),
  },
  {
    accessorKey: "phone",
    header: "Phone",
    enableSearching: false,
    filterFn: true,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.phone}</span>
    ),
  },
  {
    accessorKey: "roles",
    header: "Roles",
    enableSearching: false,
    filterFn: false,
    cell: ({ row }) => <RolesPopup roles={row.original.roles} />,
  },
  StatusCell(onAction, {
    statusEnum: UserStatus,
    useToggle: false,
    actionType: "status",
    canPerformOnRecord,
    moduleName: "user",
  }),
];