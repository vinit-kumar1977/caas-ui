import { z } from "zod";

export const tenantProductMappingSchema = z
  .object({
    productIds: z
      .array(z.string().uuid("Select valid products"), {
        required_error: "Product selection is required",
      })
      .max(100, "A tenant can have at most 100 mapped products")
      .refine((productIds) => new Set(productIds).size === productIds.length, {
        message: "Duplicate product assignments are not allowed",
      }),
  })
  .strict();

export default tenantProductMappingSchema;
