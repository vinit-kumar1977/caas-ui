import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import WebThreads from "@/components/WebThreads";
import erpPhoto from "@/assets/erpPhoto.png";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-layout min-h-screen w-full flex bg-background text-foreground">
      <div
        className="hidden lg:flex w-1/2 relative flex-col justify-between p-10 overflow-hidden border-r border-border bg-cover bg-center"
        style={{ backgroundImage: `url(${erpPhoto})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#5227FF]/40 via-[#09090b]/70 to-[#09090b] z-0"></div>

        <div className="relative z-10 flex items-center justify-between w-full">
          <Link to="/" className="flex items-center gap-1 text-white">
            <span className="text-3xl font-black tracking-tighter">Endureva</span>
            <span className="text-3xl font-light tracking-tight opacity-80">Innovations</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
            <Sparkles className="w-5 h-5 text-blue-400" strokeWidth={2} />
            <span className="text-sm font-semibold tracking-wide uppercase text-white">
              ERP Solution
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md text-white">
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter leading-[1.1] mb-4">
            Master Your Business Ecosystem.
          </h1>
          <p className="text-base opacity-80 font-medium">
            Unify your data, automate complex workflows, and unlock actionable insights with our
            comprehensive enterprise management platform.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-sm font-medium text-white/70">
          <p>© 2026 Endureva Innovations</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center relative p-4 sm:p-6 overflow-hidden">
        <div className="absolute inset-0 z-0 bg-[#09090b]">
          <WebThreads color1="#5227FF" color2="#283b95" color3="#FFFFFF" />
        </div>

        <motion.div
          className="w-full max-w-[380px] relative z-10 bg-black/30 backdrop-blur-md p-6 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] border border-white/10"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeUp} className="mb-6 text-center lg:text-left">
            <h2 className="text-2xl font-black tracking-tight text-white mb-1">{title}</h2>
            {subtitle && <p className="text-sm text-white/70 font-medium">{subtitle}</p>}
          </motion.div>
          <motion.div variants={fadeUp}>{children}</motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export const inputClass =
  "w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/40 outline-none focus:bg-white/20 focus:border-white/40 transition-colors";
export const labelClass = "block text-sm font-medium text-white mb-1";
export const buttonClass =
  "w-full rounded-md bg-[#5227FF] hover:bg-[#4320d6] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 transition-colors";