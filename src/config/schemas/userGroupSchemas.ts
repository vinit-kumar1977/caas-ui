import { z } from "zod";

export const GROUP_TYPES = ["static", "dynamic"];

// Create + edit share one schema. `userIds` is only rendered on the create form
// (members of an existing group are managed from the Members tab), so it stays optional.
export const userGroupSchemas = z.object({
  name: z
    .string({ required_error: "Group name is required" })
    .trim()
    .min(1, "Group name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters"),

  code: z
    .string({ required_error: "Group code is required" })
    .trim()
    .min(1, "Group code is required")
    .min(2, "Code must be at least 2 characters")
    .max(50, "Code must not exceed 50 characters")
    .regex(/^[A-Za-z0-9_-]+$/, "Code can only contain letters, numbers, hyphens and underscores"),

  description: z
    .string()
    .trim()
    .max(500, "Description must not exceed 500 characters")
    .optional()
    .or(z.literal("")),

  groupType: z.enum(GROUP_TYPES, { required_error: "Please select a group type" }),

  isActive: z.boolean().optional(),

  userIds: z.array(z.string()).optional(),
});

// Add-members form (POST /user-groups/:id/members)
export const addMembersSchema = z.object({
  userIds: z
    .array(z.string(), { required_error: "Select at least one user" })
    .min(1, "Select at least one user"),
});

export default userGroupSchemas;
