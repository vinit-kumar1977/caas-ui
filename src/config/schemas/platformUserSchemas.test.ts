import { describe, expect, it } from "vitest";
import { platformUserCreateSchema, platformUserUpdateSchema } from "./platformUserSchemas";

const validUser = {
  email: "admin@example.com",
  name: "Platform Admin",
  password: "A-secure-passphrase",
  phoneNumber: "+14155552671",
  profile: "https://example.com/profile",
  status: "active",
};

describe("platform user UI validation", () => {
  it("accepts backend-compatible create data and converts empty optional values to null", () => {
    const result = platformUserCreateSchema.safeParse({
      ...validUser,
      phoneNumber: "",
      profile: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phoneNumber).toBeNull();
      expect(result.data.profile).toBeNull();
    }
  });

  it("enforces password, international phone, name, and email constraints", () => {
    expect(platformUserCreateSchema.safeParse({ ...validUser, password: "short" }).success).toBe(false);
    expect(platformUserCreateSchema.safeParse({ ...validUser, phoneNumber: "5551234567" }).success).toBe(false);
    expect(platformUserCreateSchema.safeParse({ ...validUser, name: "  " }).success).toBe(false);
    expect(platformUserCreateSchema.safeParse({ ...validUser, email: "bad email@example.com" }).success).toBe(false);
  });

  it("accepts the immutable email for the edit form but never accepts a password", () => {
    expect(platformUserUpdateSchema.safeParse({
      email: validUser.email,
      name: validUser.name,
      phoneNumber: validUser.phoneNumber,
      profile: validUser.profile,
      status: validUser.status,
    }).success).toBe(true);
    expect(platformUserUpdateSchema.safeParse({
      name: validUser.name,
      phoneNumber: validUser.phoneNumber,
      profile: validUser.profile,
      status: validUser.status,
      password: validUser.password,
    }).success).toBe(false);
  });
});
