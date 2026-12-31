import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCreate } from "@/hooks/api";
import { verificationTokenSchema } from "@/config/schemas/identityFlowSchemas";
import AuthLayout, { buttonClass } from "./AuthLayout";
import { LOGIN } from "@/routes/webRoutes";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const [verified, setVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const tokenResult = verificationTokenSchema.safeParse(token);
  const { mutate, isPending } = useCreate(
    "/auth/email-verification/confirm",
    "email-verification",
    "Email verification",
    "Email verified",
    {
      disableInvalidate: true,
      onSuccess: () => setVerified(true),
      onError: (error) => {
        setErrorMessage(
          error?.response?.data?.message ||
          error?.response?.data?.error?.message ||
          "This verification link could not be used.",
        );
      },
    },
  );

  return (
    <AuthLayout
      title={verified ? "Email verified" : "Verify your email"}
      subtitle={verified ? "Your account is ready to use." : "Confirm your email address to activate your account."}
    >
      {verified ? (
        <Link to={LOGIN} className={`${buttonClass} inline-block`}>
          Go to sign in
        </Link>
      ) : !tokenResult.success ? (
        <p role="alert" className="text-sm text-red-400">
          {tokenResult.error.issues[0]?.message || "The verification link is invalid or expired."}
        </p>
      ) : (
        <div className="space-y-4">
          {errorMessage && <p role="alert" className="text-sm text-red-400">{errorMessage}</p>}
          <button
            type="button"
            className={buttonClass}
            disabled={isPending}
            onClick={() => {
              setErrorMessage("");
              mutate({ body: { token: tokenResult.data } });
            }}
          >
            {isPending ? "Verifying…" : "Verify email"}
          </button>
        </div>
      )}
    </AuthLayout>
  );
}
