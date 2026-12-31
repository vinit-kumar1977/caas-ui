export const notificationDispatchChannels = [
  { value: "send-email", label: "Email" },
  { value: "send-sms", label: "SMS" },
  { value: "send-whatsapp", label: "WhatsApp" },
  { value: "send-push", label: "Push" },
  { value: "send-in-app", label: "In-app" },
  { value: "send-slack", label: "Slack" },
  { value: "send-webhook", label: "Webhook" },
  { value: "templates", label: "Upsert template" },
];

export const createNotificationPayload = (channel, tenantId = "", productId = "") => {
  const context = { tenantId, productId };
  if (channel === "send-email") return { ...context, to: "", subject: "", text: "" };
  if (channel === "send-sms") return { ...context, to: "", body: "" };
  if (channel === "send-whatsapp") return { ...context, to: "", body: "" };
  if (channel === "send-push") return { ...context, tokens: [], title: "", body: "" };
  if (channel === "send-in-app") return { ...context, userId: "", title: "", body: "" };
  if (channel === "send-slack") return { ...context, text: "" };
  if (channel === "send-webhook") return { ...context, url: "", body: {} };
  return { ...context, channel: "EMAIL", templateId: "", content: {} };
};
