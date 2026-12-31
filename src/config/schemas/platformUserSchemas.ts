import { z } from "zod";

const containsBackendControlCharacter = (value: string) =>
  Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint <= 0x1f || codePoint === 0x7f;
  });

const nameSchema = z.string({ required_error: "User name is required" })
  .min(2, "User name must be at least 2 characters")
  .max(100, "User name cannot exceed 100 characters")
  .refine(
    (value) => value === value.trim() && !containsBackendControlCharacter(value),
    "User name cannot have surrounding whitespace or control characters",
  );

const emailSchema = z.string({ required_error: "Email is required" })
  .min(5, "Email must be at least 5 characters")
  .max(254, "Email cannot exceed 254 characters")
  .email("Enter a valid email address")
  .regex(/^[^\s,;]+$/, "Email cannot contain whitespace, commas, or semicolons");

const passwordSchema = z.string({ required_error: "Password is required" })
  .min(12, "Password must be at least 12 characters")
  .max(128, "Password cannot exceed 128 characters")
  .refine((value) => !containsBackendControlCharacter(value), "Password cannot contain control characters");

const phoneSchema = z.preprocess(
  (value) => value === "" ? null : value,
  z.string()
    .max(16, "Phone number cannot exceed 16 characters")
    .regex(/^\+[1-9][0-9]{7,14}$/, "Use international format, e.g. +14155552671")
    .nullable()
    .optional(),
);

const profileSchema = z.preprocess(
  (value) => value === "" ? null : value,
  z.string()
    .min(1, "Profile cannot be empty")
    .max(2048, "Profile cannot exceed 2048 characters")
    .refine((value) => value === value.trim(), "Profile cannot have surrounding whitespace")
    .nullable()
    .optional(),
);

const statusSchema = z.enum(
  ["active", "inactive", "suspended", "pending", "locked"],
  { required_error: "User status is required" },
);

const editableFields = {
  name: nameSchema,
  phoneNumber: phoneSchema,
  profile: profileSchema,
  status: statusSchema,
};

export const platformUserCreateSchema = z.object({
  email: emailSchema,
  name: nameSchema,
  password: passwordSchema,
  phoneNumber: phoneSchema,
  profile: profileSchema,
  status: statusSchema,
}).strict();

export const platformUserUpdateSchema = z.object(editableFields)
  .extend({ email: emailSchema.optional() })
  .strict()
  .refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: "At least one field must be updated",
  });

export const platformUserSchemas = platformUserCreateSchema;
export default platformUserSchemas;
