export const groupTypeOptions = [
  { label: "Static", value: "static" },
  { label: "Dynamic", value: "dynamic" },
];

export const groupStatusOptions = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

// `userIds` options (and its search / load-more handlers) are injected by
// ManageUserGroupModal, because they come from a paginated users/list query.
export const userGroupFormFields = [
  {
    name: "name",
    label: "Group Name",
    type: "text",
    placeholder: "e.g., Manager Team",
    required: true,
    colSpan: "col-span-12",
  },
  {
    name: "code",
    label: "Group Code",
    type: "text",
    placeholder: "e.g., MANAGER_TEAM",
    required: true,
    helpText: "Unique identifier. Cannot be changed after the group is created.",
    colSpan: "col-span-12",
  },
  {
    name: "groupType",
    label: "Group Type",
    type: "select",
    placeholder: "Select group type",
    required: true,
    options: groupTypeOptions,
    colSpan: "col-span-12",
  },
  {
    name: "isActive",
    label: "Active",
    type: "boolean",
    colSpan: "col-span-12",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "What is this group used for?",
    colSpan: "col-span-12",
  },
  {
    name: "userIds",
    label: "Initial Members",
    type: "multi-select",
    isMulti: true,
    placeholder: "Select users to add",
    colSpan: "col-span-12",
  },
];

export const addMembersFormFields = [
  {
    name: "userIds",
    label: "Users",
    type: "multi-select",
    isMulti: true,
    placeholder: "Search and select users",
    required: true,
    colSpan: "col-span-12",
  },
];
