export const projectPriorityOptions = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Urgent", value: "urgent" },
];

export const projectStatusOptions = [
  { label: "Not Started", value: "not_started" },
  { label: "In Progress", value: "in_progress" },
  { label: "On Hold", value: "on_hold" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const completePercentageOptions = Array.from({ length: 20 }, (_, i) => {
  const value = (i + 1) * 5;
  return { label: `${value}%`, value };
});

export const projectFormFields = [
  {
    name: "name",
    label: "Project Name",
    type: "text",
    placeholder: "e.g., Website Redesign",
    required: true,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "ownerId",
    label: "Owner",
    type: "select",
    placeholder: "Select project owner",
    required: false,
    options: [],
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "companyId",
    label: "Company",
    type: "select",
    placeholder: "Select company",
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
    options: projectPriorityOptions,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  // {
  //   name: "status",
  //   label: "Status",
  //   type: "select",
  //   placeholder: "Select status",
  //   required: false,
  //   options: projectStatusOptions,
  //   colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  // },
  {
    name: "completePercentage",
    label: "Complete Percentage",
    type: "select",
    placeholder: "Select percentage",
    required: false,
    options: completePercentageOptions,
    colSpan: "col-span-12 md:col-span-6 lg:col-span-4",
  },
  {
    name: "startDate",
    label: "Start Date",
    type: "date",
    placeholder: "Select date",
    required: false,
    showIcon: true,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "endDate",
    label: "End Date",
    type: "date",
    placeholder: "Select date",
    required: false,
    showIcon: true,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "summary",
    label: "Summary",
    type: "textarea",
    placeholder: "Short one-line summary of the project",
    required: false,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe the project scope, goals and details",
    required: false,
    colSpan: "col-span-12 md:col-span-6",
  },
  {
    name: "attachment",
    label: "Attachments",
    type: "file",
    placeholder: "Upload files related to this project",
    required: false,
    maxFiles: 5,
    colSpan: "col-span-12",
  },
];