import { z } from "zod";

const hasControlCharacter = (value) =>
  Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint <= 0x1f || codePoint === 0x7f;
  });

const moduleNameSchema = z.string({ required_error: "Module name is required" })
  .min(1, "Module name is required")
  .min(2, "Module name must be at least 2 characters")
  .max(150, "Module name cannot exceed 150 characters")
  .refine(
    (value) => value === value.trim() && Boolean(value.trim()) && !hasControlCharacter(value),
    "Module name cannot have surrounding whitespace or control characters",
  );

const moduleCodeSchema = z.string({ required_error: "Code is required" })
  .min(1, "Code is required")
  .regex(/^[a-z][a-z0-9_]{2,99}$/, "Use 3-100 lowercase letters, numbers, or underscores; start with a letter");

const routeKeySchema = z.string({ required_error: "Route key is required" })
  .min(1, "Route key is required")
  .regex(/^[a-z/_-]{2,150}$/, "Use lowercase letters, slashes, underscores, or hyphens");

const isJsonValue = (value: unknown): boolean => {
  const stack = [value];

  while (stack.length) {
    const current = stack.pop();
    if (
      current === null ||
      typeof current === "string" ||
      typeof current === "boolean"
    ) {
      continue;
    }
    if (typeof current === "number") {
      if (Number.isFinite(current)) continue;
      return false;
    }
    if (typeof current !== "object") return false;
    if (Array.isArray(current)) {
      stack.push(...current);
      continue;
    }

    const prototype = Object.getPrototypeOf(current);
    if (prototype !== Object.prototype && prototype !== null) return false;
    stack.push(...Object.values(current));
  }

  return true;
};

const settingsSchema = z.record(z.string(), z.unknown(), {
  required_error: "Settings are required",
}).superRefine((value, context) => {
  if (Object.keys(value).length > 100) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Settings cannot contain more than 100 properties" });
  }
  let serialized: string;
  try {
    serialized = JSON.stringify(value);
  } catch {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Settings must contain valid JSON values" });
    return;
  }
  if (!Object.values(value).every(isJsonValue)) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Settings must contain valid JSON values" });
  }
  if (new TextEncoder().encode(serialized).length > 65536) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Settings must be no larger than 64 KB" });
  }
});

const sortOrderSchema = z.preprocess(
  (value) => value === "" || value === null ? undefined : value,
  z.coerce.number({
    required_error: "Sort order is required",
    invalid_type_error: "Sort order is required",
  }).int().min(0).max(1000000),
);

const moduleSchemasBase = z.object({
  name: moduleNameSchema,
  code: moduleCodeSchema,
  routeKey: routeKeySchema,
  icon: z.string()
    .regex(/^[a-zA-Z0-9_-]{1,80}$/, "Icon key may contain letters, numbers, underscores, and hyphens")
    .optional()
    .nullable()
    .or(z.literal("")),
  status: z.enum(["active", "inactive", "archived"], { required_error: "Status is required" }),
  sortOrder: sortOrderSchema,
  description: z.string().max(2000, "Description cannot exceed 2000 characters").optional().nullable().or(z.literal("")),
  settings: settingsSchema,
});

export const moduleSchemas = moduleSchemasBase.superRefine((value, context) => {
  if (new TextEncoder().encode(JSON.stringify(value)).length > 8 * 1024) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["settings"],
      message: "Module request must be no larger than the server's 8 KB JSON limit",
    });
  }
});
