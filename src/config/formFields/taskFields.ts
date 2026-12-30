export const taskPriorityOptions = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Urgent", value: "urgent" },
];

export const taskStatusOptions = [
  { label: "To Do", value: "todo" },
  { label: "In Progress", value: "in_progress" },
  { label: "Blocked", value: "blocked" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const completionPercentageOptions = Array.from({ length: 21 }, (_, i) => {
  const value = i * 5; 
  return { label: `${value}%`, value };
});

export const taskFormFields = [
  {
    name: "name",
    label: "Task Name",
    type: "text",
    placeholder: "e.g., Implement Authentication API",
    required: true,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "projectId",
    label: "Project",
    type: "select",
    placeholder: "Select project",
    required: true,
    options: [], 
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "ownerId",
    label: "Owner",
    type: "select",
    placeholder: "Select task owner",
    required: false,
    options: [], 
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "vendorId",
    label: "Vendor",
    type: "select",
    placeholder: "Select vendor",
    required: false,
    options: [], 
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "assigneeIds",
    label: "Assignees",
    type: "select",
    isMulti: true,
    multiple: true,
    placeholder: "Select assignees",
    required: false,
    options: [], 
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "priority",
    label: "Priority",
    type: "select",
    placeholder: "Select priority",
    required: false,
    options: taskPriorityOptions,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    placeholder: "Select status",
    required: false,
    options: taskStatusOptions,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "completionPercentage",
    label: "Completion Percentage",
    type: "select",
    placeholder: "Select percentage",
    required: false,
    options: completionPercentageOptions,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "startDate",
    label: "Start Date",
    type: "datetime",
    placeholder: "Select start date & time",
    required: false,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "endDate",
    label: "End Date",
    type: "datetime",
    placeholder: "Select end date & time",
    required: false,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe the task requirements and details",
    required: false,
    colSpan: "col-span-12",
  },
  {
    name: "attachment",
    label: "Attachments",
    type: "file",
    placeholder: "Upload files related to this task",
    required: false,
    maxFiles: 5,
    colSpan: "col-span-12",
  },
];