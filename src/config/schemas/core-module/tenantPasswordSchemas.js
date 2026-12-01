
import { z } from "zod";

const passwordSchema = z
  .string({
    required_error: "Password is required",
    invalid_type_error: "Password must be a string",
  })
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must not exceed 128 characters")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(
    /[^A-Za-z0-9\s]/,
    "Password must contain at least one special character"
  )
  .refine(
    (password) => !/\s/.test(password),
    "Password must not contain spaces"
  )
  .refine(
    (password) => !/(.)\1{4,}/.test(password),
    "Password must not contain the same character 5 or more times consecutively"
  )
  .refine(
    (password) =>
      !/(password|passw0rd|qwerty|123456|12345678|admin|letmein)/i.test(
        password
      ),
    "Password contains a commonly used weak pattern"
  );

export const tenantPasswordSchemas = z
  .object({
    password: passwordSchema,

    confirmPassword: z
      .string({
        required_error: "Please confirm your password",
        invalid_type_error: "Confirm password must be a string",
      })
      .min(1, "Please confirm your password")
      .max(128, "Confirm password must not exceed 128 characters"),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default tenantPasswordSchemas;
