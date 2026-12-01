import Readmore from "@/components/common/Readmore";
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AUTH_BASE_URL } from "@/lib/utils";
import ActionColumn from "@/components/common/ActionColumn";
import { companyStatusOptions, companyTypeOptions } from "@/config/formFields/access-management/companyFormFields";
import CopyData from "@/components/common/CopyData";
import TimeStampColumn from "@/components/common/TimeStampColumn";
import StatusBadge from "@/components/common/StatusBadge";

const COMPANY_TYPE_LABELS = {
    private_limited: "Private Limited",
    public_limited: "Public Limited",
    llp: "LLP",
    partnership: "Partnership",
    proprietorship: "Proprietorship",
    opc: "One Person Company",
    others: "Other",
};

export const companyColumns = (onAction, { canPerformOnRecord }) => [
    {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
            <ActionColumn
                record={row.original}
                resource="companie"
                onAction={onAction}
                canPerformOnRecord={canPerformOnRecord}
                actions={[
                    "detail",
                    "edit",
                    "delete",
                ]}
                approval={{
                    form: "companies",
                    invalidateKeys: ["companies"],
                }}
            />
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        meta: {
            fieldType: "select",
            filterOptions: companyStatusOptions,
        },
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => {
            const rawStatus = row.original.status;
            // Agar backend boolean (true/false) bhej raha ho toh safe conversion
            const statusValue =
                typeof rawStatus === "boolean"
                    ? rawStatus
                        ? "active"
                        : "inactive"
                    : rawStatus;

            return <StatusBadge status={statusValue} />;
        },
    },
    {
        accessorKey: "code",
        header: "Code",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.code || "-"}
            </span>
        ),
    },
    {
        accessorKey: "profilePicture",
        header: "Profile",
        enableSorting: false,
        cell: ({ row }) => {
            let profileUrl = row.original.profilePicture;
            const BACKEND_BASE_URL = AUTH_BASE_URL() + '/api/v1';

            if (typeof profileUrl !== 'string') {
                profileUrl = null;
            }

            if (profileUrl && !profileUrl.startsWith('http')) {
                const serverUrl = BACKEND_BASE_URL.replace('/api/v1', '');
                profileUrl = `${serverUrl}${profileUrl}`;
            }

            const companyName = row.original.name || "NA";
            const fallbackText = companyName.charAt(0).toUpperCase();

            return (
                <Avatar className="h-7 w-7 border shadow-sm">
                    {profileUrl && (
                        <AvatarImage src={profileUrl} alt={companyName} className="object-cover" />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                        {fallbackText}
                    </AvatarFallback>
                </Avatar>
            );
        },
    },
    {
        accessorKey: "name",
        header: "Company Name",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="inline-block pl-[26px] text-muted-foreground whitespace-nowrap">
                {row.original.name}
            </span>
        ),
    },
    {
        accessorKey: "companyType",
        header: "Company Type",
        meta: {
            fieldType: "select",
            filterOptions: companyTypeOptions,
        },
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => {
            const type = row.original.companyType;
            const label = COMPANY_TYPE_LABELS[type] || type?.replace(/_/g, " ") || "-";
            return (
                <span className="inline-block pl-[26px] text-muted-foreground whitespace-nowrap">
                    {label}
                </span>
            );
        },
    },
    {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
            <CopyData text={row.original.name}>
                <span className="text-muted-foreground whitespace-nowrap">
                    {row.original.email || "-"}
                </span>
            </CopyData>
        ),
    },
    {
        accessorKey: "phoneNo",
        header: "Phone",
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.phoneNo || "-"}
            </span>
        ),
    },
    {
        accessorKey: "currency",
        header: "Currency",
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.currency || "-"}
            </span>
        ),
    },
    {
        accessorKey: "gstin",
        header: "GSTIN",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.gstin || "-"}
            </span>
        ),
    },
    {
        accessorKey: "panNo",
        header: "PAN Number",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.panNo || "-"}
            </span>
        ),
    },
    {
        accessorKey: "cinNo",
        header: "CIN Number",
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.cinNo || "-"}
            </span>
        ),
    },
    {
        accessorKey: "taxNumber",
        header: "Fax Number",
        enableSorting: false,
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.taxNumber || "-"}
            </span>
        ),
    },
    {
        accessorKey: "formationDate",
        header: "Formation Date",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.formationDate || "-"}
            </span>
        ),
    },
    {
        accessorKey: "booksBeginningFrom",
        header: "Books Beginning From",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.booksBeginningFrom || "-"}
            </span>
        ),
    },
    {
        accessorKey: "goLiveDate",
        header: "Go Live Date",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.goLiveDate || "-"}
            </span>
        ),
    },
    {
        accessorKey: "city",
        header: "City",
        enableSearching: true,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.city || "-"}
            </span>
        ),
    },
    {
        accessorKey: "state",
        header: "State",
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.state || "-"}
            </span>
        ),
    },
    {
        accessorKey: "country",
        header: "Country",
        enableSearching: false,
        filterFn: true,
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.country || "-"}
            </span>
        ),
    },
    {
        accessorKey: "pincode",
        header: "Pincode",
        cell: ({ row }) => (
            <span className="text-muted-foreground whitespace-nowrap">
                {row.original.pincode || "-"}
            </span>
        ),
    },
    {
        accessorKey: "communicationAddress",
        header: "Comm. Address",
        enableSorting: false,
        cell: ({ row }) => (
            <Readmore text={row.original.communicationAddress} maxWidth={150} className="text-muted-foreground" />
        ),
    },
    {
        accessorKey: "registeredAddress",
        header: "Reg. Address",
        enableSorting: false,
        cell: ({ row }) => (
            <Readmore text={row.original.registeredAddress} maxWidth={150} className="text-muted-foreground" />
        ),
    },
    {
        accessorKey: "remarks",
        header: "Remarks",
        enableSorting: false,
        cell: ({ row }) => (
            <Readmore text={row.original.remarks} maxWidth={120} className="text-muted-foreground" />
        ),
    },
    ...TimeStampColumn({
        columns: [
            {
                accessorKey: "createdAt",
                header: "Created At",
                enableSearching: false,
                filterFn: true,
            },
            {
                accessorKey: "updatedAt",
                header: "Updated At",
                enableSearching: false,
                filterFn: true,
            },
        ],
    }),
];