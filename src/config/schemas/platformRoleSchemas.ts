import { z } from "zod";

const roleNameSchema = z.string({ required_error: "Role name is required" })
  .min(2, "Role name must be at least 2 characters")
  .max(150, "Role name cannot exceed 150 characters")
  .refine(
    (value) => value === value.trim() && !Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint <= 0x1f || codePoint === 0x7f;
    }),
    "Role name cannot have surrounding whitespace or control characters",
  );

const roleCodeSchema = z.string({ required_error: "Role code is required" })
  .min(3, "Role code must be at least 3 characters")
  .max(100, "Role code cannot exceed 100 characters")
  .regex(/^[a-z][a-z0-9_]{2,99}$/, "Use lowercase letters, numbers, and underscores; start with a letter");

const roleDescriptionSchema = z.string()
  .max(2000, "Description cannot exceed 2000 characters")
  .optional()
  .nullable()
  .or(z.literal(""));

const roleStatusSchema = z.enum(["active", "inactive", "archived"], {
  required_error: "Role status is required",
});

export const platformRoleCreateSchema = z.object({
  code: roleCodeSchema,
  name: roleNameSchema,
  description: roleDescriptionSchema,
  status: roleStatusSchema,
}).strict();

export const platformRoleUpdateSchema = z.object({
  code: roleCodeSchema.optional(),
  name: roleNameSchema,
  description: roleDescriptionSchema,
  status: roleStatusSchema,
}).strict();

export const roleSchemas = platformRoleCreateSchema;
export default roleSchemas;
