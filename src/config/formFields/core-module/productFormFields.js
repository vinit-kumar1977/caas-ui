 
export const productStatusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
]
 
export const productFormFields = [
  {
    name: "code",
    label: "Product Code",
    type: "text",
    placeholder: "e.g. erp_solutions",
    required: true,
  },
 
  {
    name: "name",
    label: "Product Name",
    type: "text",
    placeholder: "Enter Product Name",
    required: true,
  },
 
  {
    name: "status",
    label: "Status",
    type: "select",
    placeholder: "Select Status",
    required: true,
    options: productStatusOptions,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Enter Product Description",
    required: false,
  },
];