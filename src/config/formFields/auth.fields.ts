import { commonFields } from "./common.fields";

export const loginFields = [
  commonFields.login,
  commonFields.password,
];

export const signupFields = [
  {
    name: "name",
    label: "Full Name",
    type: "text",
    placeholder: "Enter your full name",
    required: true,
    colSpan: "col-span-12",
  },
  commonFields.email,
  commonFields.password,
  {
    ...commonFields.password,       
    name: "confirmPassword",        
    label: "Confirm Password",     
  }
];