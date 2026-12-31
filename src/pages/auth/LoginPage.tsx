import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  User,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
  MapPin,
  Dumbbell,
  UtensilsCrossed,
  Users,
  FolderKanban,
  CalendarCheck,
  Receipt,
  Fingerprint,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  Timer,
  LifeBuoy,
  Activity,
  Mail,
  FileText,
} from "lucide-react";
import WebThreads from "@/components/WebThreads";
import { useSignIn } from "@/features/auth/auth.mutation";
import { useCreate } from "@/hooks/api";
import { FORGOT_PASSWORD } from "@/routes/webRoutes";

const COMPANY = "BTS";
const COMPANY_SUFFIX = "PVT LTD";
const REMEMBER_KEY = "bts_remember_login";

// Trust & info — replace with your real details
const SUPPORT_EMAIL = "support@bts.com";
const HELP_URL = "/help";
const STATUS_URL = "/status";
const APP_VERSION = import.meta.env?.VITE_APP_VERSION || "1.0.0";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validate = ({ login, password, mfaCode }, needsMfaCode = false) => {
  const errors = {};
  const v = login.trim();
  if (!v) errors.login = "Enter your email or user ID";
  else if (v.includes("@") && !EMAIL_RE.test(v)) errors.login = "Enter a valid email address";
  else if (!v.includes("@") && v.length < 3) errors.login = "User ID must be at least 3 characters";

  if (!password) errors.password = "Enter your password";
  else if (password.length < 6) errors.password = "Password must be at least 6 characters";
  if (needsMfaCode && !/^[A-Za-z0-9]{6,32}$/.test(mfaCode || "")) {
    errors.mfaCode = "Enter a valid authenticator or recovery code";
  }
  return errors;
};

const FEATURES = [
  {
    icon: MapPin,
    title: "Real-Time Tracking",
    text: "See every vehicle, asset and field employee live on one map. Set geo-fences, replay past routes and get instant alerts for over-speeding, idling or route changes.",
    points: ["Live GPS", "Geo-fencing", "Trip history", "Route playback", "Speed alerts", "Fleet reports"],
  },
  {
    icon: Dumbbell,
    title: "Gym Management",
    text: "Run your gym from one dashboard — sign up members, sell plans, assign trainers and track daily check-ins. Automatic fee and renewal reminders keep collections on time.",
    points: ["Memberships", "Attendance", "Trainer slots", "Fee reminders", "Diet plans", "Renewals"],
  },
  {
    icon: UtensilsCrossed,
    title: "Restaurant Booking",
    text: "Manage tables, reservations and walk-ins on a live floor plan. Take orders, send KOTs to the kitchen and turn tables faster without double bookings.",
    points: ["Table layout", "Reservations", "Orders", "KOT", "Waitlist", "Online menu"],
  },
  {
    icon: Users,
    title: "HR Management",
    text: "Keep every employee record, document and leave request in one place. Process payroll accurately, onboard new hires smoothly and run performance reviews with ease.",
    points: ["Employees", "Leave", "Payroll", "Onboarding", "Appraisals", "Documents"],
  },
  {
    icon: FolderKanban,
    title: "Project Management",
    text: "Plan projects with tasks, milestones and Gantt timelines. Assign work, log time and see real-time progress across every team so deadlines are never missed.",
    points: ["Tasks", "Timelines", "Team boards", "Gantt charts", "Time logs", "Milestones"]
  },
  {
    icon: CalendarCheck,
    title: "Booking System",
    text: "Let customers book appointments and services online 24/7. Smart slot scheduling, calendar sync and automatic reminders cut no-shows and save your staff time.",
    points: ["Appointments", "Slots", "Reminders", "Online payments", "Calendar sync", "Cancellations"],
  },
  {
    icon: Fingerprint,
    title: "Attendance Management",
    text: "Capture check-ins by biometric device, mobile with location, or web. Manage shifts, track late arrivals and overtime, and export accurate reports straight to payroll.",
    points: ["Check-in / out", "Shifts", "Reports", "Geo check-in", "Overtime", "Late alerts"],
  },
  {
    icon: Receipt,
    title: "Billing",
    text: "Create GST-ready invoices in seconds and set up recurring bills. Record payments, send receipts automatically and get clear tax and revenue reports at month-end.",
    points: ["Invoices", "Payments", "GST-ready", "Recurring bills", "Receipts", "Tax reports"],
  },
];

const AUTOPLAY_MS = 4500;

// Client-side throttle (UX only — the API must enforce its own rate limit / lockout)
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;
const LOCK_KEY = "bts_login_lock_until";

// Product advertisement — replace the email with your real sales address
const SALES_EMAIL = "sales@bts.com";

function PromoBanner() {
  return (
    <section
      aria-label={`${COMPANY} products`}
      className="group relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-500/50 via-white/10 to-indigo-500/50 p-px"
    >
      <div className="relative flex items-center gap-5 overflow-hidden rounded-2xl bg-[#100d24]/95 px-5 py-4">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-600/25 blur-2xl transition-transform duration-700 group-hover:scale-125" />

        <div className="relative min-w-0 flex-1">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-300">
            The {COMPANY} Suite
          </p>
          <h3 className="text-base font-black leading-snug tracking-tight text-white xl:text-lg">
            {FEATURES.length} products.{" "}
            <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              One secure login.
            </span>
          </h3>
          <p className="mt-1 text-[13px] leading-snug text-white/60">
            Switch between tracking, attendance, HR, billing and more without signing in again.
          </p>
        </div>

        <div className="relative flex shrink-0 flex-col items-end gap-3">
          <ul className="flex -space-x-2" aria-label="Included products">
            {FEATURES.map(({ icon: Icon, title }) => (
              <li
                key={title}
                title={title}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#100d24] bg-gradient-to-br from-violet-500 to-indigo-700 transition-transform hover:z-10 hover:-translate-y-1"
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5 text-white" />
                <span className="sr-only">{title}</span>
              </li>
            ))}
          </ul>
          <a
            href={`mailto:${SALES_EMAIL}?subject=${encodeURIComponent(`${COMPANY} product demo`)}`}
            className="group/cta inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-[#1b1240] transition hover:bg-violet-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            Request a demo
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

function ServiceCarousel({ items }) {
  const reduceMotion = useReducedMotion();
  const [[index, direction], setSlide] = useState([0, 1]);
  const [paused, setPaused] = useState(false);
  const total = items.length;

  const goTo = useCallback(
    (next, dir) => setSlide(([cur]) => [((next % total) + total) % total, dir ?? (next > cur ? 1 : -1)]),
    [total]
  );
  const next = useCallback(() => setSlide(([cur]) => [(cur + 1) % total, 1]), [total]);
  const prev = useCallback(() => setSlide(([cur]) => [(cur - 1 + total) % total, -1]), [total]);

  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const t = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, reduceMotion, next]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  const { icon: Icon, title, text, points } = items[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Our services"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm xl:p-5"
    >
      {/* Header */}
      <div className="mb-2.5 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-300">
          Our Services
          <span className="ml-2 font-medium tabular-nums text-white/45">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous service"
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next service"
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Slide */}
      <div className="relative min-h-[92px] overflow-hidden" aria-live={paused ? "polite" : "off"}>
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={index}
            custom={direction}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) next();
              else if (info.offset.x > 50) prev();
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}: ${title}`}
            className="flex cursor-grab items-start gap-4 active:cursor-grabbing"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-700 shadow-[0_0_28px_rgba(124,58,237,0.55)] ring-1 ring-white/20">
              <Icon className="h-6 w-6 text-white" />
            </span>
            <div className="min-w-0 select-none">
              <h3 className="text-lg font-bold leading-tight text-white xl:text-xl">{title}</h3>
              <p className="mt-1 text-sm leading-snug text-white/65">{text}</p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {points.map((pt) => (
                  <li
                    key={pt}
                    className="inline-flex items-center gap-1 rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-200"
                  >
                    <Check className="h-3 w-3" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Service tabs */}
      <div className="mt-3 flex items-center gap-1.5" role="tablist" aria-label="Choose a service">
        {items.map(({ icon: TabIcon, title: t }, i) => {
          const active = i === index;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={t}
              title={t}
              onClick={() => goTo(i, i > index ? 1 : -1)}
              className={`relative grid h-8 flex-1 place-items-center overflow-hidden rounded-lg border transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 ${
                active
                  ? "border-violet-400/50 bg-violet-500/15 text-white shadow-[0_0_16px_rgba(139,92,246,0.35)]"
                  : "border-white/10 text-white/50 hover:border-white/25 hover:text-white"
              }`}
            >
              <TabIcon className="h-4 w-4" />
              {active && !reduceMotion && (
                <motion.span
                  key={`${index}-${paused}`}
                  className="absolute bottom-0 left-0 h-0.5 bg-violet-400"
                  initial={{ width: "0%" }}
                  animate={{ width: paused ? "0%" : "100%" }}
                  transition={{ duration: paused ? 0 : AUTOPLAY_MS / 1000, ease: "linear" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

function Logo({ size = "lg" }) {
  const box = size === "lg" ? "h-10 w-10 text-sm" : "h-9 w-9 text-xs";
  const text = size === "lg" ? "text-xl" : "text-xl";
  return (
    <Link to="/" className="flex items-center gap-3 text-white">
      <span
        className={`${box} grid place-items-center rounded-xl bg-violet-700 font-bold tracking-wide shadow-lg shadow-violet-900/40`}
      >
        {COMPANY}
      </span>
      <span className={`${text} font-black tracking-tight`}>
        {COMPANY} <span className="font-medium text-white/60">{COMPANY_SUFFIX}</span>
      </span>
    </Link>
  );
}

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-white/90">
        {label} <span className="text-red-400">*</span>
      </label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/40"
        />
        {children}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[13px] text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LoginPage() {
  const reduceMotion = useReducedMotion();
  const handleSpotlight = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const { mutate, isPending, error: apiError } = useSignIn();
  const [emailVerificationRequired, setEmailVerificationRequired] = useState(false);
  const { mutate: requestEmailVerification, isPending: isRequestingVerification } = useCreate(
    "/auth/email-verification/request",
    "email-verification",
    "Email verification",
    "If the account needs verification, an email will be sent.",
    { disableInvalidate: true },
  );

  const [values, setValues] = useState({ login: "", password: "", mfaCode: "" });
  const [needsMfaCode, setNeedsMfaCode] = useState(false);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [remember, setRemember] = useState(false);
  const [failed, setFailed] = useState(0);
  const [lockUntil, setLockUntil] = useState(() => {
    try {
      const v = Number(sessionStorage.getItem(LOCK_KEY));
      return v > Date.now() ? v : 0;
    } catch {
      return 0;
    }
  });
  const [now, setNow] = useState(Date.now());

  // Countdown while locked
  useEffect(() => {
    if (!lockUntil) return undefined;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= lockUntil) {
        setLockUntil(0);
        try { sessionStorage.removeItem(LOCK_KEY); } catch { /* ignore */ }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [lockUntil]);

  const lockedFor = lockUntil ? Math.max(0, Math.ceil((lockUntil - now) / 1000)) : 0;
  const locked = lockedFor > 0;
  const attemptsLeft = MAX_ATTEMPTS - failed;

  // Prefill remembered login
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        setValues((v) => ({ ...v, login: saved }));
        setRemember(true);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const errors = validate(values, needsMfaCode);
  const showError = (name) => (submitted || touched[name]) && errors[name];

  const serverMessage =
    apiError?.response?.data?.message || apiError?.message || "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    if (e.target.name === "password") setCapsLock(false);
  };

  const handleKey = (e) => {
    if (e.getModifierState) setCapsLock(e.getModifierState("CapsLock"));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isPending || locked) return;
    setSubmitted(true);
    if (Object.keys(errors).length) return;

    try {
      if (remember) localStorage.setItem(REMEMBER_KEY, values.login.trim());
      else localStorage.removeItem(REMEMBER_KEY);
    } catch {
      /* storage unavailable */
    }

    mutate(
      {
        email: values.login.trim(),
        password: values.password,
        productCode: "live_traking",
        ...(needsMfaCode ? { mfaCode: values.mfaCode.trim() } : {}),
      },
      {
        onSuccess: () => {
          setFailed(0);
          setNeedsMfaCode(false);
        },
        onError: (error) => {
          const errorCode =
            error?.response?.data?.errors?.code ||
            error?.response?.data?.error?.code ||
            error?.response?.data?.code;
          if (errorCode === "MFA_REQUIRED") {
            setNeedsMfaCode(true);
            return;
          }
          if (errorCode === "EMAIL_VERIFICATION_REQUIRED") {
            setEmailVerificationRequired(true);
            return;
          }
          if (errorCode === "INVALID_MFA_CODE") {
            setNeedsMfaCode(true);
            setValues((v) => ({ ...v, mfaCode: "" }));
          } else {
            // Never keep a rejected password in memory or on screen.
            setValues((v) => ({ ...v, password: "" }));
          }
          setShowPassword(false);
          const n = failed + 1;
          if (n >= MAX_ATTEMPTS) {
            const until = Date.now() + LOCK_SECONDS * 1000;
            setNow(Date.now());
            setLockUntil(until);
            setFailed(0);
            try { sessionStorage.setItem(LOCK_KEY, String(until)); } catch { /* ignore */ }
          } else {
            setFailed(n);
          }
        },
      }
    );
  };

  const inputBase =
    "h-8 w-full rounded border bg-white/[0.06] pl-9 text-sm text-white placeholder-white/35 outline-none transition " +
    "hover:border-white/25 focus:bg-white/[0.1] focus:border-violet-500 focus:ring-4 focus:ring-violet-500/25 disabled:cursor-not-allowed disabled:opacity-50";
  const borderFor = (name) => (showError(name) ? "border-red-400/80" : "border-white/15");

  return (
    <div className="flex min-h-screen w-full bg-[#08080f] lg:h-screen lg:overflow-hidden text-white">
      {/* ---------- Left brand panel (desktop) ---------- */}
      <aside className="relative hidden w-1/2 flex-col overflow-hidden border-r gap-4 border-white/10 bg-[#101024] px-8 py-6 xl:px-7 lg:flex">
        {/* soft glow + grid texture */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl"
          animate={reduceMotion ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-indigo-700/20 blur-3xl"
          animate={reduceMotion ? undefined : { x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex flex-wrap items-center justify-between gap-4"
        >
          <Logo />
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-violet-300" strokeWidth={2} />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-white/85">
              Enterprise Portal
            </span>
          </div>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative z-10 max-w-xl"
        >
          <motion.h1
            variants={fadeUp}
            className="mb-3 text-xl font-black leading-[1.08] tracking-tighter xl:text-3xl 2xl:text-4xl"
          >
            Run your entire business from{" "}
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
              one place.
            </span>
          </motion.h1>
          {/* <motion.p variants={fadeUp} className="mb-5 text-sm leading-relaxed text-white/70 xl:text-base">
            Real-time tracking, attendance, gym, restaurant, HR, projects, bookings and billing — all with one{" "}
            {COMPANY} login.
          </motion.p> */}
          <motion.div variants={fadeUp}>
            <ServiceCarousel items={FEATURES} />
          </motion.div>
          <motion.div variants={fadeUp}>
            <PromoBanner />
          </motion.div>
        </motion.div>

        <footer className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-white/10 pt-3 text-xs text-white/50">
          <p>
            © {new Date().getFullYear()} {COMPANY} {COMPANY_SUFFIX}. All rights reserved.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link to="/privacy" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
              <ShieldCheck className="h-3.5 w-3.5" /> Privacy
            </Link>
            <Link to="/terms" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
              <FileText className="h-3.5 w-3.5" /> Terms
            </Link>
            <Link to={HELP_URL} className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
              <LifeBuoy className="h-3.5 w-3.5" /> Help
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
              <Mail className="h-3.5 w-3.5" /> Contact support
            </a>
          </nav>
        </footer>
      </aside>

      {/* ---------- Right: form ---------- */}
      <main className="relative flex w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:w-1/2 lg:py-6">
        <div className="absolute inset-0 z-0 bg-[#08080f]">
          <WebThreads color1="#6D28D9" color2="#283b95" color3="#FFFFFF" />
        </div>

        {/* Mobile / tablet brand header */}
        <div className="relative z-10 mb-8 flex w-full max-w-[420px] items-center justify-between lg:hidden">
          <Logo size="sm" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/80">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Portal
          </span>
        </div>

        {/* Mobile / tablet product chips */}
        <ul className="relative z-10 -mt-4 mb-6 flex w-full max-w-[420px] flex-wrap gap-2 lg:hidden">
          {FEATURES.map(({ icon: Icon, title }) => (
            <li
              key={title}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/75 backdrop-blur-sm"
            >
              <Icon className="h-3.5 w-3.5 text-violet-300" />
              {title}
            </li>
          ))}
        </ul>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          onMouseMove={handleSpotlight}
          className="group/card relative z-10 w-full max-w-[420px] rounded-2xl bg-gradient-to-b from-violet-500/50 via-white/10 to-white/[0.04] p-px shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_80px_-20px_rgba(124,58,237,0.45)]"
        >
          <div className="relative overflow-hidden rounded-2xl bg-[#0b0b16]/90 p-6 backdrop-blur-xl sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
            style={{
              background:
                "radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgba(139,92,246,0.14), transparent 45%)",
            }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/70 to-transparent" />
          <div className="relative">
          <motion.div variants={fadeUp} className="mb-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
              <ShieldCheck className="h-3.5 w-3.5 text-violet-300" /> Secure sign-in
            </span>
          </motion.div>

          <motion.div variants={fadeUp} className="mb-5">
            <h2 className="mb-1.5 text-2xl font-black tracking-tight sm:text-[26px]">Welcome back</h2>
            <p className="text-sm font-medium text-white/65 sm:text-[15px]">
              Enter your credentials to access your account
            </p>
          </motion.div>

          <AnimatePresence>
            {locked && (
              <motion.div
                key="locked"
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-3 text-sm text-amber-200"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Too many failed attempts. For your security, sign-in is paused for{" "}
                  <strong className="tabular-nums">{lockedFor}s</strong>.
                </span>
              </motion.div>
            )}
            {!locked && failed >= 3 && (
              <motion.p
                key="attempts"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mb-3 text-[13px] font-medium text-amber-300"
              >
                {attemptsLeft} {attemptsLeft === 1 ? "attempt" : "attempts"} left before sign-in is temporarily paused.
              </motion.p>
            )}
            {serverMessage && !isPending && !locked && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {emailVerificationRequired && (
            <button
              type="button"
              onClick={() => requestEmailVerification({ body: { email: values.login.trim() } })}
              disabled={isRequestingVerification || !values.login.trim()}
              className="mb-4 text-sm font-medium text-violet-300 underline-offset-4 hover:underline disabled:opacity-50"
            >
              {isRequestingVerification ? "Sending verification email…" : "Resend verification email"}
            </button>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <motion.div variants={fadeUp}>
              <Field id="email" label="Email" icon={User} error={showError("login")}>
                <input
                  id="email"
                  name="login"
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={254}
                  disabled={locked}
                  placeholder="test@gmail.com"
                  value={values.login}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={!!showError("login")}
                  aria-describedby={showError("login") ? "email-error" : undefined}
                  className={`${inputBase} ${borderFor("login")} pr-4`}
                />
              </Field>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Field id="password" label="Password" icon={Lock} error={showError("password")}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  maxLength={128}
                  disabled={locked}
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onKeyUp={handleKey}
                  onKeyDown={handleKey}
                  aria-invalid={!!showError("password")}
                  aria-describedby={showError("password") ? "password-error" : undefined}
                  className={`${inputBase} ${borderFor("password")} pr-9`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-0.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-white/50 transition hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
                >
                  {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
              </Field>
              {capsLock && (
                <p className="mt-2 text-[13px] font-medium text-amber-400">Caps Lock is on</p>
              )}
            </motion.div>

            {needsMfaCode && (
              <motion.div variants={fadeUp}>
                <Field id="mfaCode" label="Authenticator or recovery code" icon={Fingerprint} error={showError("mfaCode")}>
                  <input
                    id="mfaCode"
                    name="mfaCode"
                    type="text"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={32}
                    disabled={locked}
                    placeholder="Enter your code"
                    value={values.mfaCode}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={!!showError("mfaCode")}
                    aria-describedby={showError("mfaCode") ? "mfaCode-error" : undefined}
                    className={`${inputBase} ${borderFor("mfaCode")} pr-4`}
                  />
                </Field>
              </motion.div>
            )}

            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex min-h-[40px] cursor-pointer select-none items-center gap-2.5 text-white/75">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-white/30 accent-violet-600"
                />
                Remember me
              </label>
              <Link
                to={FORGOT_PASSWORD}
                className="font-semibold text-violet-300 underline-offset-4 transition-colors hover:text-violet-200 hover:underline"
              >
                Forgot password?
              </Link>
            </motion.div>

            <motion.div variants={fadeUp}>
              <motion.button
                type="submit"
                disabled={isPending || locked}
                whileTap={{ scale: isPending ? 1 : 0.985 }}
                className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-[15px] font-semibold text-white shadow-lg shadow-violet-900/40 transition hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-700/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 blur-sm transition-all duration-700 ease-out group-hover:left-[130%]"
                />
                {locked ? (
                  <>
                    <Timer className="h-4 w-4" /> Try again in {lockedFor}s
                  </>
                ) : isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" /> Signing in…
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>

          
          </div>
          </div>
        </motion.div>

        {/* Desktop info bar */}

        {/* Mobile footer */}
        <div className="relative z-10 mt-8 flex w-full max-w-[420px] flex-wrap items-center justify-between gap-3 text-xs text-white/50 lg:hidden">
          <p>
            © {new Date().getFullYear()} {COMPANY} {COMPANY_SUFFIX} · v{APP_VERSION}
          </p>
          <nav className="flex gap-4">
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to={HELP_URL} className="hover:text-white">Help</Link>
          </nav>
        </div>
      </main>
    </div>
  );
}