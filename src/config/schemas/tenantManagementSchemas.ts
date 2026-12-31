import { z } from "zod";

const containsBackendControlCharacter = (value: string) =>
  Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint <= 0x1f || codePoint === 0x7f;
  });

const tenantCodeSchema = z
  .string({ required_error: "Tenant code is required" })
  .min(2, "Tenant code must be at least 2 characters")
  .max(30, "Tenant code cannot exceed 30 characters")
  .regex(
    /^[A-Z][A-Z0-9_]{1,29}$/,
    "Use uppercase letters, numbers, and underscores; start with a letter",
  );

const tenantNameSchema = z
  .string({ required_error: "Tenant name is required" })
  .min(2, "Tenant name must be at least 2 characters")
  .max(100, "Tenant name cannot exceed 100 characters")
  .refine(
    (value) =>
      value === value.trim() && !containsBackendControlCharacter(value),
    "Tenant name cannot have surrounding whitespace or control characters",
  );

const subDomainSchema = z
  .string({ required_error: "Subdomain is required" })
  .min(1, "Subdomain is required")
  .max(30, "Subdomain cannot exceed 30 characters")
  .regex(
    /^[a-z0-9](?:[a-z0-9-]{0,28}[a-z0-9])?$/,
    "Use lowercase letters, numbers, and internal hyphens",
  );

const statusSchema = z.enum(["active", "inactive", "suspended", "archived"], {
  required_error: "Tenant status is required",
});

const settingsSchema = z
  .record(z.string(), z.unknown())
  .superRefine((settings, context) => {
    if (Object.keys(settings).length > 100) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Settings cannot contain more than 100 keys",
      });
    }
    if (
      Object.keys(settings).some((key) =>
        ["__proto__", "prototype", "constructor"].includes(key),
      )
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Settings contain a reserved key",
      });
    }
    if (new TextEncoder().encode(JSON.stringify(settings)).length > 16 * 1024) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Settings cannot exceed 16 KB",
      });
    }
  });

export const tenantManagementCreateSchema = z
  .object({
    code: tenantCodeSchema,
    name: tenantNameSchema,
    subDomain: subDomainSchema,
    status: statusSchema,
    settings: settingsSchema.optional(),
  })
  .strict();

export const tenantManagementUpdateSchema = z
  .object({
    code: tenantCodeSchema.optional(),
    name: tenantNameSchema,
    subDomain: subDomainSchema,
    status: statusSchema,
    settings: settingsSchema.optional(),
  })
  .strict();

export const tenantManagementSchema = tenantManagementCreateSchema;
export default tenantManagementSchema;
