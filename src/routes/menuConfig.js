import {
  DASHBOARD,
  HOME,
  // PRODUCTS,
  ROLE,
  TENANTS,
  LIVE_TRAKING,
  HISTORY_PLAYBACK,
  HISTORY,
} from "@/routes/webRoutes";

import * as LucideIcons from "lucide-react";


import { PERMISSION_KEYS as K } from "@/config/permissionKeys";

import {
  ScanFace,
} from "lucide-react";
import { FaHistory } from "react-icons/fa";
import { FaRegCirclePlay } from "react-icons/fa6";

export const menuSections = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Home", icon: ScanFace, path: HOME, alwaysVisible: true },
      { name: "Dashboard", icon: LucideIcons.LayoutDashboard, path: DASHBOARD, permissionKey: K.DASHBOARD },
      {
        name: "CORE MODULE",
        icon: LucideIcons.Blocks,
        subItems: [
          // { name: "Modules", icon: LucideIcons.MdViewModule, path: PRODUCTS, permissionKey: K.PRODUCT },
          // { name: "Products", icon: LucideIcons.Package, path: PRODUCTS, permissionKey: K.PRODUCT },
          { name: "Tenants", icon: LucideIcons.Building2, path: TENANTS, permissionKey: K.TENANT },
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
          // { name: "Users", icon: LucideIcons.User, path: USER, permissionKey: K.USER },
          // { name: "Invitations", icon: LucideIcons.MailPlus, path: INVITATIONS, permissionKey: K.INVITATION },
          { name: "Roles", icon: LucideIcons.ShieldCheck, path: ROLE, permissionKey: K.ROLE },
          // { name: "Permissions", icon: LucideIcons.ShieldCheck, path: PERMISSIONS, permissionKey: K.PERMISSION },
        ],
      },
    ],
  },
];