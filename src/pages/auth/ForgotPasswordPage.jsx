import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MailCheck, ArrowLeft } from "lucide-react";
import AuthLayout, { inputClass, labelClass, buttonClass } from "./AuthLayout";
import { useCreate } from "@/hooks/api/useCreate";
import { LOGIN } from "@/routes/webRoutes";

export default function ForgotPasswordPage() {
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const { mutate, isPending } = useCreate(
    "/auth/forgot-password",
    ["forgot-password"],
    "Reset link",
    "If an account exists, a password reset link has been sent",
    {
      disableInvalidate: true,
      onSuccess: () => setSent(true),
    },
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = login.trim();
    if (value.length < 3) {
      setError("Please enter your email or username (min 3 characters).");
      return;
    }
    setError("");
    mutate({ body: { login: value } });
  };

  return (
    <AuthLayout
      title={sent ? "Check your email" : "Forgot password?"}
      subtitle={
        sent
          ? "We've processed your request."
          : "Enter your email or username and we'll send you a reset link"
      }
    >
      {sent ? (
        <div className="text-center space-y-4">
          <MailCheck className="w-12 h-12 mx-auto text-blue-400" />
          <p className="text-sm text-white/80">
            If an account exists for <span className="font-semibold text-white">{login}</span>, a
            password reset link has been sent to the registered email. The link is valid for 15
            minutes.
          </p>
          <Link to={LOGIN} className={`${buttonClass} inline-block`}>
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login" className={labelClass}>Email or Username</label>
            <input
              id="login"
              type="text"
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="Enter your email or username"
              className={inputClass}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
          </div>

          <button type="submit" disabled={isPending} className={buttonClass}>
            {isPending ? "Sending..." : "Send Reset Link"}
          </button>

          <Link
            to={LOGIN}
            className="flex items-center justify-center gap-1 text-sm text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}