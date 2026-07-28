import {
  LayoutDashboard,
  FolderKanban,
  LayoutTemplate,
  BarChart3,
  HardDrive,
  User,
  Settings,
  Bell,
  Shield,
  Wand2,
  Layers,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export const MAIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Projects", href: "/dashboard/projects", icon: FolderKanban },
  { label: "Templates", href: "/dashboard/templates", icon: LayoutTemplate },
  { label: "PSD Import", href: "/editor?psd=1", icon: Layers, badge: "New" },
  { label: "AI Import", href: "/editor?import=1", icon: Wand2 },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Storage", href: "/dashboard/storage", icon: HardDrive },
];

export const ACCOUNT_NAV: NavItem[] = [
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export const ADMIN_NAV: NavItem[] = [
  { label: "Admin Panel", href: "/dashboard/admin", icon: Shield },
];
