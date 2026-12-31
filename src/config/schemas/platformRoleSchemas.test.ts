import { describe, expect, it } from "vitest";
import { platformRoleCreateSchema, platformRoleUpdateSchema } from "./platformRoleSchemas";

const validRole = {
  code: "support_agent",
  name: "Support agent",
  description: "Can assist customers",
  status: "active",
};

describe("platform role UI validation", () => {
  it("accepts backend-compatible role create payloads", () => {
    expect(platformRoleCreateSchema.safeParse(validRole).success).toBe(true);
  });

  it("enforces role code and label validation", () => {
    expect(platformRoleCreateSchema.safeParse({ ...validRole, code: "Support Agent" }).success).toBe(false);
    expect(platformRoleCreateSchema.safeParse({ ...validRole, name: " Support agent " }).success).toBe(false);
    expect(platformRoleCreateSchema.safeParse({ ...validRole, description: "x".repeat(2001) }).success).toBe(false);
  });

  it("accepts the immutable role code for the edit form resolver", () => {
    expect(platformRoleUpdateSchema.safeParse({
      name: validRole.name,
      description: validRole.description,
      status: validRole.status,
      code: validRole.code,
    }).success).toBe(true);
  });
});
