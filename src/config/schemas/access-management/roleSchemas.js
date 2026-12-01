import { z } from "zod";
 
export const roleSchemas = z.object({
  name: z.string({
    required_error: "Role name is required",
  })
    .min(1, "Role name is required")
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must not exceed 50 characters"),
 
  // slug: z.string({
  //   required_error: "Slug is required",
  // })
  //   .min(1, "Slug is required")
  //   .min(2, "Slug must be at least 2 characters")
  //   .max(50, "Slug must not exceed 50 characters")
  //   .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
 
  // status: z.enum(["active", "inactive", "draft"], {
  //   required_error: "Please select a status",
  // }),
});
 
export default roleSchemas;