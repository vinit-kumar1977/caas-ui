import { z } from "zod";

import { isValidEmail } from "@/lib/emailValidation";

export const baseTypeSchemas = {
  text: z.string().trim(),
  textarea: z.string().trim(),
  select: z.string({ required_error: "Please select an option" }),

  email: z
    .string({ invalid_type_error: "Must be a valid text" })
    .trim()
    .email({ message: "Invalid email address" }),

  login: z.string().trim(),

  password: z
    .string()
    .trim()
    .min(6, { message: "Password must be at least 6 characters" }),

  date: z.coerce.date({
    required_error: "Please select a date",
    invalid_type_error: "Invalid date format",
  }),

  number: z.coerce.number({
    required_error: "Number is required",
    invalid_type_error: "Must be a valid number",
  }),

  checkbox: z.boolean().default(false),
};

export const commonValidations = {};

export const companySchemas = z.object({
  tenantId: z.string().optional(),

  profilePicture: z.any().optional(),

  code: z.string({ required_error: "Company code is required" })
    .min(1, "Company code is required")
    .min(2, "Company code must be at least 2 characters"),

  name: z.string({ required_error: "Company name is required" })
    .min(1, "Company name is required")
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must not exceed 100 characters"),

  email: z.string({ required_error: "Email is required" })
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .refine(isValidEmail, { message: "Please enter a valid email address" }),

  phoneNo: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number (starts with 6-9)")
    .optional()
    .or(z.literal(""))
    .or(z.null()),

  currency: z.string({ required_error: "Please select a currency" })
    .min(1, "Currency is required"),

  city: z.string({ required_error: "City is required" })
    .min(1, "City is required"),

  state: z.string({ required_error: "State is required" })
    .min(1, "State is required"),

  country: z.string({ required_error: "Country is required" })
    .min(1, "Country is required"),

  pincode: z.string({ required_error: "Pincode is required" })
    .min(1, "Pincode is required")
    .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit pincode"),

  communicationAddress: z.string({ required_error: "Communication Address is required" })
    .min(1, "Communication Address is required")
    .min(3, "Communication Address must be at least 3 characters")
    .max(200, "Communication Address must not exceed 200 characters"),

  registeredAddress: z.string({ required_error: "Registered Address is required" })
    .min(1, "Registered Address is required")
    .min(3, "Registered Address must be at least 3 characters")
    .max(200, "Registered Address must not exceed 200 characters"),

  // status: z.enum(["draft", "active", "inactive"], {
  //   required_error: "Please select a status",
  // }),

  companyType: z.enum([
    "ltd_company",
    "pvt_ltd",
    "llp",
    "partnership_firm",
    "proprietary_huf_boi_aop",
    "chs",
    "trust",
    "government_authority",
    "government",
    "semi_government",
  ], {
    required_error: "Please select a company type",
  }),

  panNo: z.string({ required_error: "PAN Number is required" })
    .trim() 
    .min(1, "PAN Number is required")
    .regex(/^[A-Z0-9]+$/, "Please enter in UPPERCASE only")
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Please enter a valid PAN (e.g., ABCDE1234F)"),

  gstin: z.string({ required_error: "GSTIN is required" })
    .trim() 
    .min(1, "GSTIN is required")
    .regex(/^[A-Z0-9]+$/, "Please enter in UPPERCASE only")
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Please enter a valid GSTIN (e.g., 27ABCDE1234F1Z5)"),

  taxNumber: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),
  cinNo: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),
  remarks: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),

  booksBeginningFrom: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),
  goLiveDate: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),
  formationDate: z.string().nullish().transform(val => (val === "" || val === null) ? undefined : val),
}).passthrough();

export default companySchemas;