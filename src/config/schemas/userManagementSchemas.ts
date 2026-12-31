import { z } from "zod";

const hasControlCharacters = (value: string) =>
  Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127;
  });

const nameSchema = z.string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must be at most 100 characters")
  .refine((value) => !hasControlCharacters(value) && value.trim().length > 0, "Enter a valid name");

const emailSchema = z.string()
  .email("Enter a valid email address")
  .max(254, "Email must be at most 254 characters");

const phoneSchema = z.string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, "Use an international number such as +14155552671")
  .or(z.literal(""))
  .transform((value) => value || null);

const profileSchema = z.string()
  .max(2048, "Profile URL must be at most 2048 characters")
  .url("Enter a valid profile URL")
  .or(z.literal(""))
  .transform((value) => value || null);

const statusSchema = z.enum(["active", "inactive", "suspended", "pending", "locked"]);

export const userManagementCreateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z.string()
    .min(12, "Password must be at least 12 characters")
    .max(128, "Password must be at most 128 characters")
    .refine((value) => !hasControlCharacters(value), "Password contains invalid characters"),
  phoneNumber: phoneSchema.optional(),
  profile: profileSchema.optional(),
  status: statusSchema,
}).strict();

export const userManagementUpdateSchema = z.object({
  name: nameSchema,
  email: emailSchema.optional(),
  phoneNumber: phoneSchema.optional(),
  profile: profileSchema.optional(),
  status: statusSchema,
}).strict();
