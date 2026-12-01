export const acceptInvitationFields = [
    { name: "name", label: "Full Name", type: "text", placeholder: "e.g., John Doe", required: true, colSpan: "col-span-12" },
    { name: "username", label: "User ID", type: "text", placeholder: "e.g., jodoe", required: true, colSpan: "col-span-12" },
    { name: "phone", label: "Phone Number", type: "text", placeholder: "Enter Phone Number", required: false, digitsOnly: true, maxLength: 10, colSpan: "col-span-12" },
    { name: "password", label: "Password", type: "password", placeholder: "Create a password", required: true, colSpan: "col-span-12" },
    { name: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Re-enter password", required: true, colSpan: "col-span-12" },
];