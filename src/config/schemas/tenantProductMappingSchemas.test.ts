import { describe, expect, it } from "vitest";
import { tenantProductMappingSchema } from "./tenantProductMappingSchemas";

const productId = "d9428888-122b-4b44-ae42-2244b706ce7b";
const uniqueProductIds = Array.from(
  { length: 101 },
  (_, index) => `d9428888-122b-4b44-ae42-${String(index).padStart(12, "0")}`,
);

describe("tenant product mapping UI validation", () => {
  it("allows empty replacement and unique UUID product selections", () => {
    expect(
      tenantProductMappingSchema.safeParse({ productIds: [] }).success,
    ).toBe(true);
    expect(
      tenantProductMappingSchema.safeParse({ productIds: [productId] }).success,
    ).toBe(true);
  });

  it("allows the backend maximum of 100 mapped products", () => {
    expect(
      tenantProductMappingSchema.safeParse({
        productIds: uniqueProductIds.slice(0, 100),
      }).success,
    ).toBe(true);
  });

  it("rejects invalid, duplicate, or excessive product assignments", () => {
    expect(
      tenantProductMappingSchema.safeParse({ productIds: ["not-a-uuid"] })
        .success,
    ).toBe(false);
    expect(
      tenantProductMappingSchema.safeParse({
        productIds: [productId, productId],
      }).success,
    ).toBe(false);
    expect(
      tenantProductMappingSchema.safeParse({
        productIds: uniqueProductIds,
      }).success,
    ).toBe(false);
  });
});
