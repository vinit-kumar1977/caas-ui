import React from "react";
import Sheet from "@/components/common/Sheet";
import { ActionBadge, StatusBadge, UserCell, formatDateTime } from "@/config/columns/activityLogColumns";

const Field = ({ label, value, mono }) => (
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className={`mt-0.5 text-sm text-foreground break-words ${mono ? "font-mono text-xs" : ""}`}>{value || "-"}</p>
  </div>
);

const ChangeValue = ({ value, tone }) => {
  if (value === null || value === undefined) {
    return <span className="text-muted-foreground">-</span>;
  }
  return <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${tone}`}>{String(value)}</span>;
};

const ActivityLogDetailSheet = ({ log, onClose }) => (
  <Sheet
    isOpen={!!log}
    onClose={onClose}
    title="Activity Details"
    subtitle={log ? formatDateTime(log.timestamp) : ""}
    width="max-w-lg"
  >
    {log && (
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <ActionBadge action={log.action} />
          <StatusBadge status={log.status} />
        </div>

        <p className="text-sm font-semibold text-foreground">{log.description}</p>

        {log.errorMessage && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {log.errorMessage}
          </div>
        )}

        <div className="rounded-xl border border-border p-3">
          <UserCell user={log.user} />
          <p className="mt-2 text-xs text-muted-foreground">Role: {log.user.role}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-border p-4">
          <Field label="Module" value={log.module} />
          <Field label="Entity" value={log.entity} />
          <Field label="Entity ID" value={log.entityId} mono />
          <Field label="Request ID" value={log.requestId} mono />
          <Field label="IP Address" value={log.ipAddress} mono />
          <Field label="Device" value={log.device} />
        </div>

        <div>
          <h4 className="mb-2 text-sm font-bold text-foreground">Changes</h4>
          {log.changes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
              No field changes recorded
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/30 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Field</th>
                    <th className="px-3 py-2 font-semibold">Before</th>
                    <th className="px-3 py-2 font-semibold">After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {log.changes.map((change) => (
                    <tr key={change.field}>
                      <td className="px-3 py-2 font-medium text-foreground">{change.field}</td>
                      <td className="px-3 py-2">
                        <ChangeValue value={change.oldValue} tone="bg-red-50 text-red-700" />
                      </td>
                      <td className="px-3 py-2">
                        <ChangeValue value={change.newValue} tone="bg-emerald-50 text-emerald-700" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    )}
  </Sheet>
);

export default ActivityLogDetailSheet;