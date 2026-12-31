
export const PERMISSION_KEYS = {
  DASHBOARD: "dashboard",

  // Core
  PRODUCT: "product",
  TENANT: "tenant",

  // IAM
  COMPANY: "companie",
  USER: "user",
  ROLE: "role",
  USER_GROUP: "user-groups",
  PERMISSION: "permission",
  INVITATION: "invitations",

  // Workflow
  WORKFLOW_CREATION: "workflow-creation",
  STAGE_CREATION: "stage-creation",
  APPROVER_CREATION: "approver-creation",
  PENDING_APPROVALS: "pending-approvals",
  WORKFLOW_CONFIGURATION: "workflow-configuration",

  // Project management
  PROJECT: "project",
  TASK: "task",

  // Inventory
  INVENTORY_ITEM: "inventory-item",
  INVENTORY_ITEM_GROUP: "inventory-item-group",
  INVENTORY_UNIT: "inventory-unit",
  WAREHOUSE: "warehouse",
  WAREHOUSE_LOCATION: "warehouse-location",
  STOCK: "stock",
  STOCK_MOVEMENT: "stock-movement",
  LOW_STOCK_ALERT: "low-stock-alert",

  // Purchasing
  SUPPLIER: "supplier",
  PURCHASE_REQUEST: "purchase-request",
  PURCHASE_ORDER: "purchase-order",
  GOODS_RECEIPT: "goods-receipt",

  // Email
  EMAIL_TEMPLATE: "email-templates",
  EMAIL_CONFIGURATION: "email-configurations",

  // Module management
  MODULE_MANAGEMENT: "modules",
  FEATURE_CATALOG: "feature_catalogs",
  MODULE: "module",
  SUBMODULE: "submodule",
  FORM: "form",
  SECTION: "section",
  LAYOUT: "layout",
  TAB: "tab",
  FIELD: "field",
  MODULE_BUILDER: "module-builder",
  TEST_MODULE: "test-module",

  // Audit
  ACTIVITY_LOG: "activity-log",

  // Automation / Scheduler
  JOB_SCHEDULER: "job_scheduler",
  SCHEDULER: "job_scheduler",
};

const K = PERMISSION_KEYS;

export const PERMISSION_MODULE_OPTIONS = [
  { label: "Dashboard", value: K.DASHBOARD },
  { label: "Product Management", value: K.PRODUCT },
  { label: "Tenant Management", value: K.TENANT },
  { label: "Company Management", value: K.COMPANY },
  { label: "User Management", value: K.USER },
  { label: "Role Management", value: K.ROLE },
  { label: "User Groups", value: K.USER_GROUP },
  { label: "Permission Management", value: K.PERMISSION },
  { label: "Workflow Creation", value: K.WORKFLOW_CREATION },
  { label: "Stage Creation", value: K.STAGE_CREATION },
  { label: "Approver Creation", value: K.APPROVER_CREATION },
  { label: "Pending Approvals", value: K.PENDING_APPROVALS },
  { label: "Workflow Configuration", value: K.WORKFLOW_CONFIGURATION },
  { label: "Projects", value: K.PROJECT },
  { label: "Tasks", value: K.TASK },
  { label: "Inventory - Items", value: K.INVENTORY_ITEM },
  { label: "Inventory - Item Groups", value: K.INVENTORY_ITEM_GROUP },
  { label: "Inventory - Units", value: K.INVENTORY_UNIT },
  { label: "Inventory - Warehouses", value: K.WAREHOUSE },
  { label: "Inventory - Warehouse Locations", value: K.WAREHOUSE_LOCATION },
  { label: "Inventory - Stock on Hand", value: K.STOCK },
  { label: "Inventory - Stock Movements", value: K.STOCK_MOVEMENT },
  { label: "Inventory - Low Stock Alerts", value: K.LOW_STOCK_ALERT },
  { label: "Purchasing - Suppliers", value: K.SUPPLIER },
  { label: "Purchasing - Purchase Requests", value: K.PURCHASE_REQUEST },
  { label: "Purchasing - Purchase Orders", value: K.PURCHASE_ORDER },
  { label: "Purchasing - Goods Receipts", value: K.GOODS_RECEIPT },
  { label: "Email Templates", value: K.EMAIL_TEMPLATE },
  { label: "Email Configurations", value: K.EMAIL_CONFIGURATION },
  { label: "Module", value: K.MODULE },
  { label: "Platform Modules", value: K.MODULE_MANAGEMENT },
  { label: "Feature Catalogs", value: K.FEATURE_CATALOG },
  { label: "Sub Module", value: K.SUBMODULE },
  { label: "Forms", value: K.FORM },
  { label: "Section", value: K.SECTION },
  { label: "Layout", value: K.LAYOUT },
  { label: "Tabs", value: K.TAB },
  { label: "Fields", value: K.FIELD },
  { label: "Activity Logs", value: K.ACTIVITY_LOG },
  { label: "Job Schedulers", value: K.JOB_SCHEDULER },
];