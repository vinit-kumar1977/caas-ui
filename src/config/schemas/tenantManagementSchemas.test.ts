import { describe, expect, it } from "vitest";
import {
  tenantManagementCreateSchema,
  tenantManagementUpdateSchema,
} from "./tenantManagementSchemas";

const validTenant = {
  code: "ACME_01",
  name: "Acme Corporation",
  subDomain: "acme-01",
  status: "active",
  settings: {},
};

describe("tenant management UI validation", () => {
  it("accepts tenant payloads supported by the backend", () => {
    expect(tenantManagementCreateSchema.safeParse(validTenant).success).toBe(
      true,
    );
    expect(
      tenantManagementUpdateSchema.safeParse({
        name: validTenant.name,
        subDomain: validTenant.subDomain,
        status: validTenant.status,
      }).success,
    ).toBe(true);
  });

  it("matches database limits and keeps the immutable tenant code available for the edit form", () => {
    expect(
      tenantManagementCreateSchema.safeParse({
        ...validTenant,
        code: "bad-code",
      }).success,
    ).toBe(false);
    expect(
      tenantManagementCreateSchema.safeParse({
        ...validTenant,
        subDomain: "Bad--Domain",
      }).success,
    ).toBe(false);
    expect(
      tenantManagementCreateSchema.safeParse({ ...validTenant, name: " " })
        .success,
    ).toBe(false);
    expect(
      tenantManagementUpdateSchema.safeParse({ ...validTenant }).success,
    ).toBe(true);
    expect(
      tenantManagementCreateSchema.safeParse({
        ...validTenant,
        settings: Object.fromEntries(
          Array.from({ length: 101 }, (_, index) => [`key${index}`, true]),
        ),
      }).success,
    ).toBe(false);
  });
});
