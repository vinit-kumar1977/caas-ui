import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, CheckCircle2, AlertTriangle } from "lucide-react";
import AuthLayout, { inputClass, labelClass, buttonClass } from "./AuthLayout";
import { LOGIN, FORGOT_PASSWORD } from "@/routes/webRoutes";
import { useCreate } from "@/hooks/api/useCreate";

function PasswordField({ id, label, value, onChange, show, onToggle, error, autoComplete }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className={`${inputClass} pr-10`}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-2 flex items-center text-white/60 hover:text-white"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [done, setDone] = useState(false);

    const { mutate, isPending } = useCreate(
    "/auth/reset-password",
    ["reset-password"],
    "Password",
    "Password reset successfully",
    { disableInvalidate: true },
  );

  const validate = () => {
    const e = {};
    if (newPassword.length < 6) e.newPassword = "Password must be at least 6 characters.";
    if (confirmPassword !== newPassword) e.confirmPassword = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setApiError("");
    if (!validate()) return;
    mutate(
      { body: { token, newPassword, confirmPassword } },
      {
        onSuccess: () => {
          setDone(true);
          setTimeout(() => navigate(LOGIN, { replace: true }), 2500);
        },
        onError: (err) =>
          setApiError(err?.response?.data?.message || "Password reset failed"),
      },
    );
  };
  
  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This reset link is missing or incorrect">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 mx-auto text-yellow-400" />
          <Link to={FORGOT_PASSWORD} className={`${buttonClass} inline-block`}>
            Request a new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Password updated" subtitle="You can now sign in with your new password">
        <div className="text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 mx-auto text-green-400" />
          <p className="text-sm text-white/80">Redirecting to Sign In...</p>
          <Link to={LOGIN} className={`${buttonClass} inline-block`}>Go to Sign In</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set new password" subtitle="Choose a new password for your account">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <PasswordField
          id="newPassword"
          label="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          show={showNew}
          onToggle={() => setShowNew((s) => !s)}
          error={errors.newPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          show={showConfirm}
          onToggle={() => setShowConfirm((s) => !s)}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        {apiError && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {apiError}{" "}
            {/invalid|expired/i.test(apiError) && (
              <Link to={FORGOT_PASSWORD} className="underline text-white">Request a new link</Link>
            )}
          </div>
        )}

       <button type="submit" disabled={isPending} className={buttonClass}>
  {isPending ? "Updating..." : "Reset Password"}
</button>

        <Link
          to={LOGIN}
          className="block text-center text-sm text-white/70 hover:text-white transition-colors"
        >
          Back to Sign In
        </Link>
      </form>
    </AuthLayout>
  );
}