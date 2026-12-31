import { z } from "zod";

const actionConfigSchema = z.object({
  allowed: z.boolean().default(false),
  scope: z.enum(["all", "own", "company"]).default("company"),
});

const blockSchema = z.object({
  moduleKey: z.string({ required_error: "Module is required" })
    .trim()
    .min(1, "Module is required")
    .max(300, "Module key must not exceed 300 characters"),
  moduleId: z.string()
    .uuid("Please select a valid module")
    .optional()
    .or(z.literal(""))
    .or(z.literal("static_group")),
  formId: z.string().uuid("Please select a valid form").optional().or(z.literal("")),
  actions: z.record(z.string(), actionConfigSchema, {
    required_error: "Action settings are required",
  }),
});

export const permissionSchemas = z.object({
  name: z.string({ required_error: "Permission name is required" })
    .trim()
    .min(1, "Permission name is required")
    .max(150, "Permission name must not exceed 150 characters"),
  description: z.string().max(255, "Description must not exceed 255 characters").optional().nullable(),
  // status: z.enum(["active", "inactive"], {
  //   required_error: "Please select a status",
  // }),
  blocks: z.array(blockSchema, {
    required_error: "Add at least one module",
  }).min(1, "Add at least one module"),
}).superRefine((data, ctx) => {
  const hasAnyAction = data.blocks.some((b) =>
    Object.values(b.actions).some((a) => a.allowed)
  );
  if (!hasAnyAction) {
    ctx.addIssue({
      code: "custom",
      path: ["blocks"],
      message: "Enable at least one action in any module",
    });
  }

  const seen = new Set();
  data.blocks.forEach((b, i) => {
    const key = b.formId || b.moduleKey;
    if (!key) return;
    if (seen.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["blocks", i, "moduleKey"],
        message: "This module/form is already added",
      });
    }
    seen.add(key);
  });
});

export default permissionSchemas;