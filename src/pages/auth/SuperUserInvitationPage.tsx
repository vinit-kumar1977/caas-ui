import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import AuthLayout, { buttonClass, inputClass, labelClass } from "./AuthLayout";
import { useCreate } from "@/hooks/api/useCreate";
import { LOGIN } from "@/routes/webRoutes";

interface PasswordFieldProps {
  id: "password" | "confirmPassword";
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggle: () => void;
  error?: string;
}

const PasswordField = ({
  id,
  label,
  value,
  onChange,
  show,
  onToggle,
  error,
}: PasswordFieldProps) => (
  <div>
    <label htmlFor={id} className={labelClass}>
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        name={id}
        type={show ? "text" : "password"}
        autoComplete="new-password"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputClass} pr-10`}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-2 flex items-center text-white/60 hover:text-white"
      >
        {show ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </div>
    {error && (
      <p id={`${id}-error`} className="mt-1 text-xs text-red-400">
        {error}
      </p>
    )}
  </div>
);

const getApiError = (error: unknown) => {
  if (!error || typeof error !== "object" || !("response" in error)) {
    return "Unable to accept the invitation.";
  }

  const response = error.response;
  if (!response || typeof response !== "object" || !("data" in response)) {
    return "Unable to accept the invitation.";
  }

  const data = response.data;
  if (!data || typeof data !== "object") return "Unable to accept the invitation.";

  if ("message" in data && typeof data.message === "string") return data.message;
  return "Unable to accept the invitation.";
};

export default function SuperUserInvitationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim() ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [apiError, setApiError] = useState("");
  const [done, setDone] = useState(false);

  const { mutate, isPending } = useCreate(
    "/auth/super-user/invitation/accept",
    ["super-user-invitation"],
    "Super-admin invitation",
    "Invitation accepted successfully",
    {
      disableInvalidate: true,
      onSuccess: () => setDone(true),
      onError: (error) => setApiError(getApiError(error)),
    },
  );

  const validate = () => {
    const nextErrors: typeof errors = {};

    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    } else if (password.length > 128) {
      nextErrors.password = "Password must not exceed 128 characters.";
    } else if (/\s/.test(password)) {
      nextErrors.password = "Password must not contain spaces.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");

    if (!validate()) return;

    mutate({
      body: {
        token,
        password,
      },
    });
  };

  if (!token || token.length !== 64) {
    return (
      <AuthLayout title="Invalid invitation" subtitle="This invitation link is missing or incorrect">
        <div className="space-y-4 text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-yellow-400" />
          <p className="text-sm text-white/80">
            Ask your administrator to send a new invitation link.
          </p>
          <Link to={LOGIN} className={`${buttonClass} inline-block`}>
            Go to Sign In
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title="Invitation accepted" subtitle="Your super-admin account is ready">
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-400" />
          <p className="text-sm text-white/80">
            You can now sign in with your new password.
          </p>
          <button
            type="button"
            onClick={() => navigate(LOGIN, { replace: true })}
            className={buttonClass}
          >
            Go to Sign In
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set your password"
      subtitle="Create a secure password to activate your super-admin account"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          show={showPassword}
          onToggle={() => setShowPassword((visible) => !visible)}
          error={errors.password}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          show={showConfirmPassword}
          onToggle={() => setShowConfirmPassword((visible) => !visible)}
          error={errors.confirmPassword}
        />

        {apiError && (
          <div
            role="alert"
            className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
          >
            {apiError}
          </div>
        )}

        <button type="submit" disabled={isPending} className={buttonClass}>
          {isPending ? "Accepting invitation..." : "Accept Invitation"}
        </button>
      </form>
    </AuthLayout>
  );
}
