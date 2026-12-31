import { describe, expect, it } from "vitest";
import { superUserInvitationSchema } from "./superUserInvitationSchema";

describe("superuser invitation validation", () => {
  it("accepts the backend invitation body", () => {
    expect(superUserInvitationSchema.safeParse({
      name: "Casey Admin",
      email: "casey@example.com",
    }).success).toBe(true);
  });

  it("rejects missing identity fields and extra properties", () => {
    expect(superUserInvitationSchema.safeParse({ email: "casey@example.com" }).success).toBe(false);
    expect(superUserInvitationSchema.safeParse({
      name: "Casey Admin",
      email: "casey@example.com",
      roleId: "role-id",
    }).success).toBe(false);
  });
});
