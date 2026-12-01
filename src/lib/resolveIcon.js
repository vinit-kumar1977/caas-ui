import * as LucideIcons from "lucide-react";

// Accepts a lucide icon name (as saved by the builder's IconField) or an icon component
export const resolveIcon = (icon) => {
  if (!icon) return null;
  if (typeof icon === "string") return LucideIcons[icon] || null;
  return icon;
};
