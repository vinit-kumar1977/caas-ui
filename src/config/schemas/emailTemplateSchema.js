import { z } from "zod";

export const emailTemplateSchema = z
  .object({
    templateType: z.enum(["master", "tenant"], {
      required_error: "Please select a template type",
    }),

    tenantId: z.string().optional().or(z.literal("")).nullable(),

    templateKey: z
      .string({ required_error: "Template key is required" })
      .min(1, "Template key is required")
      .max(50, "Template key must not exceed 50 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Template key may only contain letters, numbers, hyphens and underscores"
      ),

    name: z
      .string({ required_error: "Template name is required" })
      .min(1, "Template name is required")
      .min(2, "Template name must be at least 2 characters")
      .max(100, "Template name must not exceed 100 characters"),

    subject: z
      .string({ required_error: "Subject is required" })
      .min(1, "Subject is required")
      .max(200, "Subject must not exceed 200 characters"),

    // status: z.enum(["active", "inactive"], {
    //   required_error: "Please select a status",
    // }),

    isDefault: z.boolean().optional().default(false),

    body: z
      .string({ required_error: "Content is required" })
      .min(1, "Content is required"),
  })
  .superRefine((values, ctx) => {
    if (values.templateType === "tenant" && !values.tenantId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tenantId"],
        message: "Please select a tenant",
      });
    }
  });

export default emailTemplateSchema;
