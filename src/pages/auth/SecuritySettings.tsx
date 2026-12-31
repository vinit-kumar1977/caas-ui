import { useMemo, useState } from "react";
import { useCreate, useFetch } from "@/hooks/api";
import { mfaCodeSchema } from "@/config/schemas/securitySettingsSchemas";

interface AuthContext {
  tenantId?: string | null;
  tenantName?: string | null;
  productId?: string | null;
  productName?: string | null;
  productCode?: string | null;
}

interface AuthContextResponse {
  item?: { tenants?: AuthContext[] };
  data?: { item?: { tenants?: AuthContext[] }; tenants?: AuthContext[] };
}

interface EnrollmentResponse {
  item?: { secret?: string; otpauthUrl?: string };
  data?: { item?: { secret?: string; otpauthUrl?: string } };
}

const contextList = (response: AuthContextResponse | undefined): AuthContext[] => {
  const data = response?.data ?? response;
  const item = data?.item ?? data?.data?.item ?? {};
  return Array.isArray(item.tenants) ? item.tenants : [];
};

export default function SecuritySettings() {
  const [code, setCode] = useState("");
  const [enrollment, setEnrollment] = useState<{ secret?: string; otpauthUrl?: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [mfaEnabled, setMfaEnabled] = useState<boolean | null>(null);
  const [validationError, setValidationError] = useState("");
  const { data: contextResponse, isLoading: isLoadingContexts, isError: isContextError } =
    useFetch("auth/contexts");
  const contexts = useMemo(() => contextList(contextResponse), [contextResponse]);
  const { mutate: beginEnrollment, isPending: isStartingEnrollment } = useCreate(
    "/auth/mfa/totp/enroll",
    "auth/mfa/totp",
    "Authenticator setup",
    "Authenticator setup started",
    {
      disableInvalidate: true,
      onSuccess: (response: EnrollmentResponse) => setEnrollment(response?.data?.item ?? response?.item ?? null),
    },
  );
  const { mutate: confirmEnrollment, isPending: isConfirming } = useCreate(
    "/auth/mfa/totp/confirm",
    "auth/mfa/totp",
    "Authenticator setup",
    "Two-factor authentication enabled",
    {
      disableInvalidate: true,
      onSuccess: (response: EnrollmentResponse & { item?: { recoveryCodes?: string[] }; data?: { item?: { recoveryCodes?: string[] } } }) => {
        const item = response?.data?.item ?? response?.item ?? {};
        setRecoveryCodes(Array.isArray(item.recoveryCodes) ? item.recoveryCodes : []);
        setEnrollment(null);
        setMfaEnabled(true);
        setCode("");
      },
    },
  );
  const { mutate: disableMfa, isPending: isDisabling } = useCreate(
    "/auth/mfa/totp/disable",
    "auth/mfa/totp",
    "Authenticator",
    "Two-factor authentication disabled",
    {
      disableInvalidate: true,
      onSuccess: () => {
        setMfaEnabled(false);
        setEnrollment(null);
        setRecoveryCodes([]);
        setCode("");
      },
    },
  );

  const submitCode = (operation: (variables: { body: { code: string } }) => void) => {
    const result = mfaCodeSchema.safeParse(code.trim());
    if (!result.success) {
      setValidationError(result.error.issues[0]?.message || "Enter a valid code");
      return;
    }
    setValidationError("");
    operation({ body: { code: result.data } });
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4">
      <header>
        <h1 className="text-xl font-semibold text-foreground">Security and access</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your authenticator and review the tenant/product contexts available to this account.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">Two-factor authentication</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {mfaEnabled === true
              ? "Authenticator-based sign-in is enabled."
              : mfaEnabled === false
                ? "Authenticator-based sign-in is disabled."
                : "Set up an authenticator, or disable it using a current code if it is already enabled."}
          </p>
        </div>

        {!enrollment && mfaEnabled !== true && (
          <button
            type="button"
            onClick={() => beginEnrollment({ body: {} })}
            disabled={isStartingEnrollment}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {isStartingEnrollment ? "Starting setup…" : "Set up authenticator"}
          </button>
        )}

        {enrollment && (
          <div className="space-y-3 rounded-lg border border-border p-4">
            <p className="text-sm text-foreground">
              Add this account in your authenticator app using the secret or URI below.
            </p>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Secret</p>
              <code className="break-all text-sm text-foreground">{enrollment.secret}</code>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Authenticator URI</p>
              <code className="break-all text-xs text-foreground">{enrollment.otpauthUrl}</code>
            </div>
          </div>
        )}

        {!enrollment && (
          <div className="max-w-sm space-y-2">
            <label htmlFor="mfa-code" className="block text-sm font-medium text-foreground">
              Current authenticator or recovery code
            </label>
            <input
              id="mfa-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={32}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
            />
            {validationError && <p role="alert" className="text-sm text-destructive">{validationError}</p>}
            <button
              type="button"
              onClick={() => submitCode(disableMfa)}
              disabled={isDisabling}
              className="rounded-md border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive disabled:opacity-50"
            >
              {isDisabling ? "Disabling…" : "Disable two-factor authentication"}
            </button>
          </div>
        )}
        {enrollment && (
          <div className="max-w-sm space-y-2">
            <label htmlFor="mfa-code" className="block text-sm font-medium text-foreground">
              Verification code
            </label>
            <input
              id="mfa-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={32}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
            />
            {validationError && <p role="alert" className="text-sm text-destructive">{validationError}</p>}
            <button
              type="button"
              onClick={() => submitCode(confirmEnrollment)}
              disabled={isConfirming}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {isConfirming ? "Verifying…" : "Verify and enable"}
            </button>
          </div>
        )}

        {recoveryCodes.length > 0 && (
          <div role="status" className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
            <h3 className="font-medium text-foreground">Save your recovery codes</h3>
            <p className="my-2 text-sm text-muted-foreground">
              These codes are shown once. Store them somewhere secure.
            </p>
            <ul className="grid grid-cols-2 gap-2 font-mono text-sm text-foreground sm:grid-cols-4">
              {recoveryCodes.map((recoveryCode) => <li key={recoveryCode}>{recoveryCode}</li>)}
            </ul>
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">Available contexts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            These are the tenant and product contexts this account can access.
          </p>
        </div>
        {isLoadingContexts ? (
          <p className="text-sm text-muted-foreground">Loading contexts…</p>
        ) : isContextError ? (
          <p role="alert" className="text-sm text-destructive">Could not load available contexts.</p>
        ) : contexts.length ? (
          <ul className="divide-y divide-border">
            {contexts.map((context) => (
              <li
                key={`${context.tenantId || "global"}-${context.productId || "product"}`}
                className="flex flex-wrap justify-between gap-2 py-3 text-sm"
              >
                <span className="font-medium text-foreground">{context.tenantName || "Global workspace"}</span>
                <span className="text-muted-foreground">{context.productName || context.productCode || "Product"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No additional contexts are available.</p>
        )}
      </section>
    </main>
  );
}
