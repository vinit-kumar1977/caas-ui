import { z } from "zod";

const identifierSchema = (label: string) => z.string({ required_error: `${label} is required` })
  .min(2, `${label} must be at least 2 characters`)
  .max(100, `${label} cannot exceed 100 characters`)
  .regex(/^[a-z][a-z0-9_-]{1,99}$/, `${label} must start with a lowercase letter and contain only lowercase letters, numbers, underscores, or hyphens`);

const permissionCodeSchema = z.string({ required_error: "Permission code is required" })
  .min(5, "Permission code must be at least 5 characters")
  .max(200, "Permission code cannot exceed 200 characters")
  .regex(
    /^[a-z][a-z0-9_-]{1,99}\.[a-z][a-z0-9_-]{1,99}$/,
    "Use the lowercase resource.action format",
  );

const permissionNameSchema = z.string({ required_error: "Permission name is required" })
  .min(2, "Permission name must be at least 2 characters")
  .max(150, "Permission name cannot exceed 150 characters")
  .refine(
    (value) => value === value.trim() && !Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint <= 0x1f || codePoint === 0x7f;
    }),
    "Permission name cannot have surrounding whitespace or control characters",
  );

const permissionDescriptionSchema = z.string()
  .max(2000, "Description cannot exceed 2000 characters")
  .optional()
  .nullable()
  .or(z.literal(""));

const permissionStatusSchema = z.enum(["active", "inactive", "archived"], {
  required_error: "Permission status is required",
});

export const platformPermissionCreateSchema = z.object({
  code: permissionCodeSchema,
  name: permissionNameSchema,
  resource: identifierSchema("Resource"),
  action: identifierSchema("Action"),
  description: permissionDescriptionSchema,
  status: permissionStatusSchema,
  isSystem: z.boolean().default(false),
}).strict().superRefine((value, context) => {
  if (value.code !== `${value.resource}.${value.action}`) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["code"],
      message: "Permission code must match resource.action",
    });
  }
});

export const platformPermissionUpdateSchema = z.object({
  code: permissionCodeSchema.optional(),
  resource: identifierSchema("Resource").optional(),
  action: identifierSchema("Action").optional(),
  isSystem: z.boolean().optional(),
  name: permissionNameSchema,
  description: permissionDescriptionSchema,
  status: permissionStatusSchema,
}).strict();

export const platformPermissionSchemas = platformPermissionCreateSchema;
export default platformPermissionSchemas;
