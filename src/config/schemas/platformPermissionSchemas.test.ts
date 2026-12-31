import { describe, expect, it } from "vitest";
import {
  platformPermissionCreateSchema,
  platformPermissionUpdateSchema,
} from "./platformPermissionSchemas";

const validPermission = {
  code: "users.read",
  name: "Read users",
  resource: "users",
  action: "read",
  description: "",
  status: "active",
  isSystem: false,
};

describe("platform permission UI validation", () => {
  it("accepts backend-compatible permission create payloads", () => {
    expect(platformPermissionCreateSchema.safeParse(validPermission).success).toBe(true);
  });

  it("requires code to match valid resource and action identifiers", () => {
    expect(platformPermissionCreateSchema.safeParse({
      ...validPermission,
      code: "users.write",
    }).success).toBe(false);
    expect(platformPermissionCreateSchema.safeParse({
      ...validPermission,
      resource: "Users",
    }).success).toBe(false);
  });

  it("accepts immutable identity fields for the edit form resolver", () => {
    expect(platformPermissionUpdateSchema.safeParse({
      code: validPermission.code,
      name: validPermission.name,
      description: validPermission.description,
      status: validPermission.status,
      resource: validPermission.resource,
      action: validPermission.action,
      isSystem: validPermission.isSystem,
    }).success).toBe(true);
  });
});
