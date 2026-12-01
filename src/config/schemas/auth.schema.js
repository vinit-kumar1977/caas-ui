import { loginFields, signupFields } from "../formFields/auth.fields";
import { generateSchemaFromFields } from "./schemaHelper";

export const loginSchema = generateSchemaFromFields(loginFields);

export const signupSchema = generateSchemaFromFields(signupFields).refine(
  (data) => {
    return data.password === data.confirmPassword;
  },
  {
    message: "Passwords do not match",
    path: ["confirmPassword"], 
  }
);