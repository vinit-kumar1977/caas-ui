import { z } from "zod";

const PRODUCT_STATUSES = ["draft", "active", "inactive", "suspended", "archived"] as const;
const PRODUCT_SETTINGS_MAX_BYTES = 16 * 1024;
const REQUEST_MAX_BYTES = 8 * 1024;

const productNameSchema = z.string({ required_error: "Product name is required" })
  .min(3, "Product name must be at least 3 characters")
  .max(100, "Product name cannot exceed 100 characters")
  .refine((value) => value === value.trim() && /\S/.test(value), "Product name is required and cannot have surrounding whitespace");

const productCodeSchema = z.string({ required_error: "Product code is required" })
  .min(3, "Product code must be at least 3 characters")
  .max(30, "Product code cannot exceed 30 characters")
  .regex(/^[a-z][a-z0-9_]{2,29}$/, "Product code must start with a lowercase letter and contain only lowercase letters, numbers, and underscores");

const productSubDomainSchema = z.string({ required_error: "Product subdomain is required" })
  .min(3, "Product subdomain must be at least 3 characters")
  .max(50, "Product subdomain cannot exceed 50 characters")
  .regex(/^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])$/, "Product subdomain must use lowercase letters, numbers, and hyphens, and start and end with a letter or number");

const productDescriptionSchema = z.string()
  .max(5000, "Description cannot exceed 5000 characters")
  .optional()
  .nullable()
  .or(z.literal(""));

const productLogoSchema = z.string()
  .max(255, "Logo cannot exceed 255 characters")
  .refine(
    (value) => !Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint <= 0x1f || codePoint === 0x7f;
    }),
    "Logo cannot contain control characters",
  )
  .optional()
  .nullable()
  .or(z.literal(""));

const productSettingsKeySchema = z.string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_.-]+$/)
  .refine((key) => !["__proto__", "prototype", "constructor"].includes(key));

const isJsonValue = (root: unknown) => {
  const pending: unknown[] = [root];
  const seen = new WeakSet<object>();

  while (pending.length) {
    const value = pending.pop();
    if (value === null || typeof value === "string" || typeof value === "boolean") continue;
    if (typeof value === "number") {
      if (Number.isFinite(value)) continue;
      return false;
    }
    if (typeof value !== "object") return false;
    if (seen.has(value)) continue;
    seen.add(value);
    if (Array.isArray(value)) {
      pending.push(...value);
      continue;
    }
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;
    pending.push(...Object.values(value));
  }

  return true;
};

const productSettingsSchema = z.record(productSettingsKeySchema, z.unknown()).superRefine((settings, context) => {
  if (Object.keys(settings).length > 50) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Product settings cannot contain more than 50 entries",
    });
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(settings);
  } catch {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Product settings must contain valid JSON values",
    });
    return;
  }
  if (!Object.values(settings).every(isJsonValue)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Product settings must contain valid JSON values",
    });
  }
  if (new TextEncoder().encode(serialized).length > PRODUCT_SETTINGS_MAX_BYTES) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Product settings cannot exceed 16 KB",
    });
  }
});

const productBaseSchema = {
  name: productNameSchema,
  description: productDescriptionSchema,
  logo: productLogoSchema,
  status: z.enum(PRODUCT_STATUSES, { required_error: "Product status is required" }),
  isPublic: z.boolean().default(false),
  settings: productSettingsSchema.default({}),
};

const validateRequestSize = (value: unknown, context: z.RefinementCtx) => {
  if (new TextEncoder().encode(JSON.stringify(value)).length > REQUEST_MAX_BYTES) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["settings"],
      message: "Product request cannot exceed the server's 8 KB JSON limit",
    });
  }
};

export const productCreateSchema = z.object({
  ...productBaseSchema,
  code: productCodeSchema,
  subDomain: productSubDomainSchema,
}).strict().superRefine(validateRequestSize);

export const productUpdateSchema = z.object({
  ...productBaseSchema,
  code: productCodeSchema.optional(),
  subDomain: productSubDomainSchema.optional(),
}).strict().superRefine(validateRequestSize);

export const productSchemas = productCreateSchema;
export default productSchemas;
