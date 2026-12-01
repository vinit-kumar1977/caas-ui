// Mirrors backend: src/modules/activity/constants/activity.constants.ts
// Module values are stored as-is in `activities.module`; actions are lowercase
// for CRUD/relations and UPPER_SNAKE for auth/session events.

export const ACTIVITY_MODULES = {
  auth: "Auth",
  user: "User",
  role: "Role",
  "role-group": "Role Group",
  permission: "Permission",
  "user-group": "User Group",
  company: "Company",
  tenant: "Tenant",
  "tenant-setting": "Tenant Setting",
  invitation: "Invitation",
  product: "Product",
  project: "Project",
  task: "Task",
  "email-configuration": "Email Configuration",
  "approval-workflow": "Approval Workflow",
  approval: "Approval",
  "dynamic-email": "Dynamic Email",
  workflow: "Workflow",
  "workflow-stage": "Workflow Stage",
  "workflow-approver": "Workflow Approver",
  "workflow-configuration": "Workflow Configuration",
  import: "Import",
  module: "Module",
  submodule: "Submodule",
  form: "Form",
  layout: "Layout",
  section: "Section",
  tab: "Tab",
  field: "Field",
  "form-record": "Form Record",
  "sequence-configuration": "Sequence Configuration",
  "export-configuration": "Export Configuration",
  export: "Export",
  warehouse: "Warehouse",
  "warehouse-location": "Warehouse Location",
  inventory: "Inventory",
  "item-group": "Item Group",
  "item-master": "Item Master",
  "unit-master": "Unit Master",
  supplier: "Supplier",
  "purchase-request": "Purchase Request",
  "purchase-order": "Purchase Order",
  "goods-receipt-note": "Goods Receipt Note",
  "low-stock-alert": "Low Stock Alert",
};

export const ACTIVITY_MODULE_OPTIONS = Object.entries(ACTIVITY_MODULES).map(([value, label]) => ({
  value,
  label,
}));

export const ACTIVITY_ACTION_LABELS = {
  created: "Created",
  updated: "Updated",
  deleted: "Deleted",
  LOGIN: "Logged In",
  LOGIN_FAILED: "Login Failed",
  LOGOUT: "Logged Out",
  SESSION_REVOKED: "Session Revoked",
  TOKEN_REFRESH_REJECTED: "Token Refresh Rejected",
  CHANGE_PASSWORD: "Password Changed",
  UPDATE_PASSWORD: "Password Updated",
  FORGOT_PASSWORD_REQUEST: "Password Reset Requested",
  FORGOT_PASSWORD_RESET: "Password Reset",
  role_permission_assigned: "Permission Assigned",
  role_permission_removed: "Permission Removed",
  roles_assigned: "Roles Assigned",
  role_removed_from_group: "Role Removed From Group",
  members_added: "Members Added",
  members_removed: "Members Removed",
  invitation_resent: "Invitation Resent",
  invitation_revoked: "Invitation Revoked",
  submitted: "Submitted",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
  resolved: "Resolved",
};

export const ACTIVITY_ACTION_OPTIONS = Object.entries(ACTIVITY_ACTION_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const titleCase = (s = "") =>
  String(s)
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const getModuleLabel = (module) => ACTIVITY_MODULES[module] || titleCase(module);
export const getActionLabel = (action) => ACTIVITY_ACTION_LABELS[action] || titleCase(action);

// Visual group of an action: drives colour + icon in the timeline.
export const getActionKind = (action = "") => {
  const a = String(action).toLowerCase();
  if (a === "login_failed" || a === "token_refresh_rejected") return "danger";
  if (a === "session_revoked") return "warning";
  if (a === "login") return "login";
  if (a === "logout") return "logout";
  if (a.includes("password")) return "security";
  if (a === "created" || a.endsWith("_added") || a.endsWith("_assigned") || a === "invitation_resent") return "create";
  if (a === "deleted" || a.endsWith("_removed") || a.includes("removed_from") || a === "invitation_revoked") return "delete";
  if (a === "updated" || ["submitted", "approved", "completed", "resolved"].includes(a)) return "update";
  if (a === "rejected" || a === "cancelled") return "delete";
  return "other";
};