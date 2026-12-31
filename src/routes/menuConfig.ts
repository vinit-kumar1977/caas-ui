import {
  DASHBOARD,
  PRODUCTS,
  ROLE,
  TENANTS,
  LIVE_TRAKING,
  HISTORY_PLAYBACK,
  HISTORY,
  PLATFORM_USERS,
  PLATFORM_ROLES,
  PLATEFORM_PERMISSIONS,
  USER,
  SECURITY_SETTINGS,
  NOTIFICATION_DISPATCH,
  MODULES,
  FEATURES,
} from "@/routes/webRoutes";

import * as LucideIcons from "lucide-react";


import { PERMISSION_KEYS as K } from "@/config/permissionKeys";

import { FaHistory } from "react-icons/fa";
import { FaRegCirclePlay } from "react-icons/fa6";

export const menuSections = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", icon: LucideIcons.LayoutDashboard, path: DASHBOARD, permissionKey: K.DASHBOARD },
      {
        name: "Platform Management",
        icon: LucideIcons.Blocks,
        subItems: [
          { name: "Role", icon: LucideIcons.UserRoundCog, path: PLATFORM_ROLES },
          { name: "Permissions", icon: LucideIcons.KeyRound, path: PLATEFORM_PERMISSIONS },
          { name: "Users", icon: LucideIcons.UsersRound, path: PLATFORM_USERS },
          { name: "Modules", icon: LucideIcons.LayoutGrid, path: MODULES, permissionKey: K.TENANT },
          { name: "Features", icon: LucideIcons.Sparkles, path: FEATURES, permissionKey: K.TENANT },
          { name: "Products", icon: LucideIcons.Sparkles, path: PRODUCTS, permissionKey: K.PRODUCT },
          { name: "Tenants", icon: LucideIcons.Landmark, path: TENANTS },
        ],
      },
      {
        name: "Subscription Management",
        icon: LucideIcons.Blocks,
        subItems: [
          { name: "Plans", icon: LucideIcons.UserRoundCog, path: ROLE, permissionKey: K.ROLE },
          { name: "Subscriptions", icon: LucideIcons.KeyRound, path: TENANTS, permissionKey: K.TENANT },
          // { name: "Users", icon: LucideIcons.UsersRound, path: TENANTS, permissionKey: K.TENANT },
          // { name: "Modules", icon: LucideIcons.LayoutGrid, path: TENANTS, permissionKey: K.TENANT },
          // { name: "Features", icon: LucideIcons.Sparkles, path: TENANTS, permissionKey: K.TENANT },
          // { name: "Tenants", icon: LucideIcons.Landmark, path: TENANTS, permissionKey: K.TENANT },
        ],
      },
      {
        name: "Location & Tracking",
        icon: LucideIcons.LucideMapPin,
        subItems: [
          { name: "Live Traking", icon: LucideIcons.LocateFixed, path: LIVE_TRAKING },
          { name: "Playback History", icon: FaRegCirclePlay, path: HISTORY_PLAYBACK },
          { name: "History", icon: FaHistory, path: HISTORY },
        ],
      },
      {
        name: "IAM (Access Management)", icon: LucideIcons.Diamond,
        subItems: [
          // { name: "Companies", icon: LucideIcons.BriefcaseBusiness, path: COMPANY, permissionKey: K.COMPANY },
          { name: "Users", icon: LucideIcons.User, path: USER, permissionKey: K.USER },
          { name: "Security", icon: LucideIcons.ShieldCheck, path: SECURITY_SETTINGS },
          { name: "Notification dispatch", icon: LucideIcons.Send, path: NOTIFICATION_DISPATCH },
          // { name: "Invitations", icon: LucideIcons.MailPlus, path: INVITATIONS, permissionKey: K.INVITATION },
          { name: "Roles", icon: LucideIcons.ShieldCheck, path: ROLE, permissionKey: K.ROLE },
          // { name: "Permissions", icon: LucideIcons.ShieldCheck, path: PERMISSIONS, permissionKey: K.PERMISSION },
        ],
      },
    ],
  },
];