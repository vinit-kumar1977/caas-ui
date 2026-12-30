import { dateFormatOptions } from "@/helpers/dateFormatOptions";
import { timeFormatOptions } from "@/helpers/timeFormatOptions";
import { z } from "zod";

const dateFormatSchema = z.enum(
  dateFormatOptions.map((option) => option.value)
);

const timeFormatSchema = z.enum(
  timeFormatOptions.map((option) => option.value)
);

export const tenantSettingSchemas = z
  .object({
    dateFormat: dateFormatSchema.optional().nullable().or(z.literal("")),

    timeFormat: timeFormatSchema.optional().nullable().or(z.literal("")),
  })
  .strict();

export default tenantSettingSchemas;
