import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const ThemeToggle = ({ className, iconClassName = "w-3 h-3" }) => {
  const { theme, setTheme } = useTheme();
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label="Toggle theme"
      className={className || "p-1 bg-muted border border-border rounded shadow-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-all"}
    >
      {isDark ? <Sun className={iconClassName} /> : <Moon className={iconClassName} />}
    </button>
  );
};

export default ThemeToggle;