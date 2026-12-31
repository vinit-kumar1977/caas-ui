import { z } from "zod";
import { toDateInputValue } from "@/lib/date";

const clearable = z
  .string()
  .nullish()
  .transform((val) => (val === "" || val === undefined ? null : val));

const clearableDate = z
  .string()
  .nullish()
  .transform((val) => toDateInputValue(val) || null);

const optionalEnum = (values) =>
  z.preprocess(
    (val) => (val === "" || val === null ? undefined : val),
    z.enum(values).optional()
  );

export const projectSchemas = z
  .object({
    name: z
      .string({ required_error: "Project name is required" })
      .min(1, "Project name is required")
      .min(2, "Project name must be at least 2 characters")
      .max(150, "Project name must not exceed 150 characters"),

    ownerId: clearable,
    companyId: clearable,

    priority: optionalEnum(["low", "medium", "high", "urgent"]),
    // status: optionalEnum(["not_started", "in_progress", "on_hold", "completed", "cancelled"]),

    startDate: clearableDate,
    endDate: clearableDate,

    completePercentage: z.coerce
      .number()
      .min(0, "Must be at least 0")
      .max(100, "Must not exceed 100")
      .optional()
      .or(z.literal("").transform(() => undefined)),

    summary: clearable,
    description: clearable,

    attachment: z.any().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date cannot be before start date",
      });
    }
  });

export default projectSchemas;
