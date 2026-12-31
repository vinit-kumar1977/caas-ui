import { z } from "zod";
import { isValidEmail } from "@/lib/emailValidation";

// Password: 8+ chars, 1 uppercase, 1 number, 1 special character
const strongPasswordRule = z.string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/\d/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const userSchemas = z.object({
  companyIds: z.array(z.string()).optional().nullable(),

  roleIds: z.array(z.string(), {
    required_error: "Please select at least one role",
    invalid_type_error: "Please select a valid role",
  }).min(1, "Please select at least one role"),

  name: z.string({
    required_error: "Full name is required",
  })
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters"),

  username: z.string({
    required_error: "Username is required",
  })
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must not exceed 50 characters"),

  email: z.string({
    required_error: "Email is required",
  })
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .refine(isValidEmail, { message: "Please enter a valid email address" }),

  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number (starts with 6-9)")
    .optional()
    .or(z.literal(""))
    .nullable(),

  // status: z.string({
  //   required_error: "Status is required",
  //   invalid_type_error: "Status is required",
  // }).min(1, "Status is required"),

  //   otherUserLogins: z.array(z.string()).optional().nullable(),

  // pendingTasks: z.string().optional().nullable(),
  otherUserLogins: z.array(z.string()).optional().nullable(),

  pendingTasks: z.array(z.string()).optional().nullable(),

  // otherUserLogins: z.string().optional().nullable().or(z.literal("")),
  // pendingTasks: z.string().optional().nullable().or(z.literal("")),

  password: strongPasswordRule
    .optional()
    .or(z.literal('')),
  confirmPassword: z.string()
    .optional()
    .or(z.literal('')),

     remarks: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),

  profile: z.any().optional().nullable(),
})
  .refine((data) => data.password === data.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"], });

export default userSchemas;