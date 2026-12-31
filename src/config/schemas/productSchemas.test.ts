import { describe, expect, it } from "vitest";
import { productCreateSchema, productUpdateSchema } from "./productSchemas";

const validProduct = {
  name: "ERP Suite",
  code: "erp_suite",
  subDomain: "erp",
  status: "active",
  isPublic: false,
  description: "",
  logo: "",
  settings: {
    theme: "dark",
    imports: "enabled",
  },
};

describe("product UI validation", () => {
  it("accepts backend-compatible create payloads", () => {
    expect(productCreateSchema.safeParse(validProduct).success).toBe(true);
  });

  it("preserves nested JSON product settings", () => {
    expect(productCreateSchema.safeParse({
      ...validProduct,
      settings: {
        appearance: { theme: "dark", layouts: ["wide", "compact"] },
        limits: { users: 25, enabled: true },
      },
    }).success).toBe(true);
  });

  it("validates product code, subdomain, and settings keys", () => {
    expect(productCreateSchema.safeParse({ ...validProduct, code: "ERP Suite" }).success).toBe(false);
    expect(productCreateSchema.safeParse({ ...validProduct, subDomain: "Bad--Domain" }).success).toBe(false);
    expect(productCreateSchema.safeParse({
      ...validProduct,
      settings: JSON.parse('{"__proto__":"blocked"}'),
    }).success).toBe(false);
  });

  it("accepts product identity fields for the edit form resolver", () => {
    expect(productUpdateSchema.safeParse({
      name: validProduct.name,
      status: validProduct.status,
      code: validProduct.code,
      subDomain: validProduct.subDomain,
      description: validProduct.description,
      logo: validProduct.logo,
      isPublic: validProduct.isPublic,
      settings: validProduct.settings,
    }).success).toBe(true);
  });

  it("rejects settings and request bodies above backend limits", () => {
    expect(productCreateSchema.safeParse({
      ...validProduct,
      settings: { payload: "x".repeat(8500) },
    }).success).toBe(false);
    expect(productCreateSchema.safeParse({
      ...validProduct,
      settings: Object.fromEntries(Array.from({ length: 51 }, (_, index) => [`setting${index}`, "value"])),
    }).success).toBe(false);
  });
});
