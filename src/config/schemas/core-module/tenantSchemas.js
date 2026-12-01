import { z } from "zod";
import { isValidEmail } from "@/lib/emailValidation";
 
export const tenantSchemas = z.object({
  productIds: z.array(z.string(), {
    required_error: "Please select at least one product",
    invalid_type_error: "Please select a valid product",
  }).min(1, "Please select at least one product"),
 
  name: z.string({
    required_error: "Tenant name is required",
  })
    .min(2, "Tenant name must be at least 2 characters")
    .max(100, "Tenant name must not exceed 100 characters"),
 
  email: z.string({
    required_error: "Email is required",
  })
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .refine(isValidEmail, { message: "Please enter a valid email address" }),
 
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number (starts with 6-9)")
    .optional()
    .or(z.literal(""))
    .or(z.null()),
 
  subDomain: z.string({
    required_error: "Subdomain is required",
  })
    .min(2, "Subdomain must be at least 2 characters")
    .regex(/^[a-zA-Z0-9-]+$/, "Subdomain can only contain letters, numbers, and hyphens"),
 
  status: z.enum(["active", "inactive", "pending", "suspended", "blocked"], {
    required_error: "Please select a status",
  }),
});
 
export default tenantSchemas;