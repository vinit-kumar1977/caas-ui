import { z } from "zod";

export const notificationDispatchSchema = z.object({
  tenantId: z.string().uuid("A valid tenantId is required"),
  productId: z.string().uuid("A valid productId is required"),
}).passthrough();

export const notificationTemplateSchema = z.object({
  tenantId: z.string().uuid("A valid tenantId is required"),
  productId: z.string().uuid("A valid productId is required"),
  channel: z.enum(["EMAIL", "SMS", "WHATSAPP", "PUSH", "IN_APP", "SLACK", "WEBHOOK"]),
  templateId: z.string().min(1).max(100),
  content: z.unknown(),
}).passthrough();

export const parseNotificationPayload = (channel: string, text: string) => {
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return { success: false as const, error: "Enter a valid JSON object." };
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { success: false as const, error: "Payload must be a JSON object." };
  }

  const schema = channel === "templates" ? notificationTemplateSchema : notificationDispatchSchema;
  const result = schema.safeParse(payload);
  if (!result.success) {
    return {
      success: false as const,
      error: result.error.issues[0]?.message || "The payload is invalid.",
    };
  }

  if (channel === "send-in-app" && !("userId" in result.data)) {
    return { success: false as const, error: "A userId is required for in-app notifications." };
  }

  return { success: true as const, data: result.data };
};
