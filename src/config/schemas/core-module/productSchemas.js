import { z } from "zod";
 
export const productSchemas = z.object({
  code: z.string({
    required_error: "Product code is required",
  })
    .min(1, "Product code is required")
    .min(2, "Product code must be at least 2 characters")
    .max(30, "Product code must not exceed 30 characters"),
 
  name: z.string({
    required_error: "Product name is required",
  })
    .min(1, "Product name is required")
    .min(2, "Product name must be at least 2 characters")
    .max(100, "Product name must not exceed 100 characters"),
 
  description: z.string()
    .max(500, "Description must not exceed 500 characters")
    .optional()
    .or(z.literal("")),
  status: z.enum(["active", "inactive"], {
    required_error: "Please select a status",
  }),
});
 
export default productSchemas;