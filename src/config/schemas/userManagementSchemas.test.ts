import { describe, expect, it } from "vitest";
import {
  userManagementCreateSchema,
  userManagementUpdateSchema,
} from "./userManagementSchemas";

const validUser = {
  name: "Casey User",
  email: "casey@example.com",
  password: "A-long-valid-password",
  phoneNumber: "+14155552671",
  profile: "https://example.com/profile.png",
  status: "active",
};

describe("user management validation", () => {
  it("accepts valid create data and converts blank optional values to null", () => {
    const result = userManagementCreateSchema.safeParse({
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

  it("enforces backend password and phone constraints", () => {
    expect(userManagementCreateSchema.safeParse({ ...validUser, password: "short" }).success).toBe(false);
    expect(userManagementCreateSchema.safeParse({ ...validUser, phoneNumber: "5551234567" }).success).toBe(false);
  });

  it("allows an immutable email in update data but rejects create-only passwords", () => {
    expect(userManagementUpdateSchema.safeParse({
      name: validUser.name,
      email: validUser.email,
      phoneNumber: validUser.phoneNumber,
      profile: validUser.profile,
      status: validUser.status,
    }).success).toBe(true);
    expect(userManagementUpdateSchema.safeParse({
      name: validUser.name,
      phoneNumber: validUser.phoneNumber,
      profile: validUser.profile,
      status: validUser.status,
      password: validUser.password,
    }).success).toBe(false);
  });
});
