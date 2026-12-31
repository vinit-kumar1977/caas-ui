import { useState } from "react";
import { useSelector } from "react-redux";
import { useCreate } from "@/hooks/api";
import { notificationDispatchChannels, createNotificationPayload } from "@/config/formFields/notificationDispatchChannels";
import { parseNotificationPayload } from "@/config/schemas/notificationDispatchSchemas";
import { useAccess } from "@/hooks/useAccess";

const NotificationDispatch = () => {
  const { isSuperAdmin } = useAccess();
  const tenantId = useSelector((state) => state.auth?.activeTenantId || "");
  const productId = useSelector((state) => state.auth?.productId || "");
  const [channel, setChannel] = useState("send-email");
  const [payloadText, setPayloadText] = useState(
    () => JSON.stringify(createNotificationPayload("send-email", tenantId, productId), null, 2),
  );
  const [payloadError, setPayloadError] = useState("");
  const [lastResult, setLastResult] = useState(null);
  const endpoint = `/notifications/${channel}`;
  const { mutate, isPending } = useCreate(
    endpoint,
    "notification-dispatch",
    "Notification",
    "Notification request accepted",
    {
      disableInvalidate: true,
      onSuccess: (response) => setLastResult(response),
    },
  );

  const handleChannelChange = (nextChannel) => {
    setChannel(nextChannel);
    setPayloadText(JSON.stringify(createNotificationPayload(nextChannel, tenantId, productId), null, 2));
    setPayloadError("");
    setLastResult(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseNotificationPayload(channel, payloadText);
    if (!result.success) {
      setPayloadError(result.error);
      return;
    }
    setPayloadError("");
    mutate({ body: result.data });
  };

  if (!isSuperAdmin) {
    return (
      <div role="alert" className="m-4 rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
        Superuser access is required to dispatch notifications.
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-5 p-4">
      <header>
        <h1 className="text-xl font-semibold text-foreground">Notification dispatch</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Send a notification through a backend channel or upsert a channel template.
        </p>
      </header>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="space-y-1.5">
          <label htmlFor="notification-channel" className="text-sm font-medium text-foreground">Channel</label>
          <select
            id="notification-channel"
            value={channel}
            onChange={(event) => handleChannelChange(event.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            {notificationDispatchChannels.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="notification-payload" className="text-sm font-medium text-foreground">Request payload (JSON)</label>
          <textarea
            id="notification-payload"
            value={payloadText}
            onChange={(event) => setPayloadText(event.target.value)}
            spellCheck={false}
            rows={16}
            className="w-full rounded-md border border-input bg-background p-3 font-mono text-xs text-foreground"
          />
          <p className="text-xs text-muted-foreground">
            Payloads require tenantId and productId. The backend validates the channel-specific fields.
          </p>
          {payloadError && <p role="alert" className="text-sm text-destructive">{payloadError}</p>}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {isPending ? "Submitting…" : channel === "templates" ? "Save template" : "Send notification"}
        </button>
      </form>
      {lastResult && (
        <pre className="overflow-auto rounded-lg border border-border bg-muted/40 p-4 text-xs text-foreground">
          {JSON.stringify(lastResult, null, 2)}
        </pre>
      )}
    </main>
  );
};

export default NotificationDispatch;
