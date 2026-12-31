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

export const taskSchemas = z
  .object({
    name: z
      .string({ required_error: "Task name is required." })
      .min(1, "Task name is required.")
      .max(255, "Name must not exceed 255 characters."),

    projectId: z
      .string({
        required_error: "Project is required.",
        invalid_type_error: "Project is required.",
      })
      .min(1, "Project is required.")
      .uuid("Project ID must be a valid UUID."),

    ownerId: clearable,
    vendorId: clearable,

    assigneeIds: z
      .preprocess(
        (val) => (val === "" || val === null || val === undefined ? [] : val),
        z.array(z.string().uuid("Invalid assignee ID")).optional()
      ),

    priority: optionalEnum(["low", "medium", "high", "urgent"]),
    status: optionalEnum(["todo", "in_progress", "blocked", "completed", "cancelled"]),

    completed: z.boolean().optional(),

    startDate: clearableDate,
    endDate: clearableDate,

    completionPercentage: z.coerce
      .number()
      .min(0, "Completion percentage cannot be less than 0.")
      .max(100, "Completion percentage cannot be greater than 100.")
      .optional()
      .nullable()
      .or(z.literal("").transform(() => undefined)),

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

export default taskSchemas;