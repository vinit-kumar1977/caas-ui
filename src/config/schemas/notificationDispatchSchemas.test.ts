import { describe, expect, it } from "vitest";
import { parseNotificationPayload } from "./notificationDispatchSchemas";

describe("notification API payload validation", () => {
  it("rejects non-object, invalid JSON, and missing context before dispatch", () => {
    expect(parseNotificationPayload("send-email", "{").success).toBe(false);
    expect(parseNotificationPayload("send-email", "[]").success).toBe(false);
    expect(parseNotificationPayload("send-email", JSON.stringify({ to: "a@example.com" })).success).toBe(false);
  });

  it("accepts channel payloads and enforces required in-app and template fields", () => {
    const context = { tenantId: "11111111-1111-4111-8111-111111111111", productId: "22222222-2222-4222-8222-222222222222" };
    expect(parseNotificationPayload("send-email", JSON.stringify({ ...context, to: "a@example.com", subject: "Hi", text: "Hello" })).success).toBe(true);
    expect(parseNotificationPayload("send-in-app", JSON.stringify(context)).success).toBe(false);
    expect(parseNotificationPayload("templates", JSON.stringify({ ...context, channel: "EMAIL", templateId: "welcome", content: {} })).success).toBe(true);
  });
});
