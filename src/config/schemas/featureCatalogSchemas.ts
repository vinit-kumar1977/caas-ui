import { z } from "zod";

const FEATURE_KEY_RESERVED_NAMES = new Set(["__proto__", "prototype", "constructor"]);
const FEATURE_MAX_PROPERTIES = 1000;
const FEATURE_MAX_JSON_BYTES = 65536;

const hasControlCharacter = (value: string) =>
  Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0);
    return codePoint <= 0x1f || codePoint === 0x7f;
  });

const hasValidFeatureKey = (value: string) =>
  Array.from(value).length >= 1 &&
  Array.from(value).length <= 128 &&
  !hasControlCharacter(value) &&
  !FEATURE_KEY_RESERVED_NAMES.has(value);

const featureKeySchema = z.string().refine(
  hasValidFeatureKey,
  "Feature keys must be 1-128 characters and cannot contain control characters or reserved names",
);

const stringFeatureValueSchema = z.string().refine(
  (value) => Array.from(value).length <= 16384,
  "Feature values cannot exceed 16384 characters",
);

const primitiveFeatureValueSchema = z.union([
  stringFeatureValueSchema,
  z.number().finite(),
  z.boolean(),
  z.null(),
]);

const validateFeatureObjectSize = (value: Record<string, unknown>, context: z.RefinementCtx) => {
  if (Object.keys(value).length > FEATURE_MAX_PROPERTIES) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Feature configuration objects cannot contain more than 1000 properties",
    });
  }
};

const createFeatureValueSchema = (remainingDepth: number): z.ZodTypeAny => {
  if (remainingDepth === 0) return primitiveFeatureValueSchema;

  const nestedValueSchema = createFeatureValueSchema(remainingDepth - 1);
  const nestedObjectSchema = z
    .record(featureKeySchema, nestedValueSchema)
    .superRefine(validateFeatureObjectSize);

  return z.union([
    primitiveFeatureValueSchema,
    z.array(nestedValueSchema).max(1000, "Feature arrays cannot contain more than 1000 items"),
    nestedObjectSchema,
  ]);
};

const featureConfigurationSchema = z
  .record(featureKeySchema, createFeatureValueSchema(15), {
    required_error: "Feature configuration is required",
  })
  .superRefine((value, context) => {
    validateFeatureObjectSize(value, context);

    const serialized = JSON.stringify(value);
    if (new TextEncoder().encode(serialized).length > FEATURE_MAX_JSON_BYTES) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Feature configuration must be no larger than 64 KB",
      });
    }
  });

const featureCatalogSchemaBase = z.object({
  name: z.string({ required_error: "Feature name is required" })
    .min(1, "Feature name is required")
    .refine((value) => Boolean(value.trim()), "Feature name is required")
    .refine(
      (value) =>
        Array.from(value).length >= 2 &&
        Array.from(value).length <= 150 &&
        value === value.trim() &&
        !hasControlCharacter(value),
      "Feature name must be 2-150 characters with no surrounding whitespace or control characters",
    ),
  featureType: z.enum([
    "access",
    "export",
    "import",
    "integration",
    "automation",
    "reporting",
    "storage",
    "communication",
    "security",
    "analytics",
    "ui",
    "other",
  ], { required_error: "Feature type is required" }),
  status: z.enum(["active", "inactive", "archived"], { required_error: "Status is required" }),
  isSystem: z.boolean().optional().default(false),
  description: z.string().refine(
    (value) => Array.from(value).length <= 2000,
    "Description cannot exceed 2000 characters",
  ).optional().nullable().or(z.literal("")),
  features: featureConfigurationSchema,
});

export const featureCatalogSchemas = featureCatalogSchemaBase.superRefine((value, context) => {
  if (new TextEncoder().encode(JSON.stringify(value)).length > 8 * 1024) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["features"],
      message: "Feature catalog request must be no larger than the server's 8 KB JSON limit",
    });
  }
});
