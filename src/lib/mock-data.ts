import type { Notification } from "./types";

export interface AnalyticsPoint {
  label: string;
  documents: number;
  exports: number;
}

export const ANALYTICS_SERIES: AnalyticsPoint[] = [
  { label: "Mon", documents: 12, exports: 8 },
  { label: "Tue", documents: 19, exports: 14 },
  { label: "Wed", documents: 15, exports: 11 },
  { label: "Thu", documents: 27, exports: 21 },
  { label: "Fri", documents: 32, exports: 26 },
  { label: "Sat", documents: 21, exports: 15 },
  { label: "Sun", documents: 18, exports: 12 },
];

export const DOC_TYPE_DISTRIBUTION = [
  { label: "Payment", value: 34, color: "#6366f1" },
  { label: "Crypto", value: 22, color: "#f59e0b" },
  { label: "Invoice", value: 18, color: "#0ea5e9" },
  { label: "Wallet", value: 12, color: "#10b981" },
  { label: "Deposit", value: 8, color: "#22c55e" },
  { label: "Withdrawal", value: 6, color: "#f43f5e" },
];

export const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "Export ready",
    body: "Your PDF export for “July Retainer” finished successfully.",
    type: "success",
    read: false,
    createdAt: Date.now() - 1000 * 60 * 6,
  },
  {
    id: "n2",
    title: "New template available",
    body: "The “Aurora” theme just landed in the template gallery.",
    type: "info",
    read: false,
    createdAt: Date.now() - 1000 * 60 * 90,
  },
  {
    id: "n3",
    title: "Storage at 62%",
    body: "You’ve used 620 MB of your 1 GB demo storage quota.",
    type: "warning",
    read: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 20,
  },
  {
    id: "n4",
    title: "Welcome to FinFlow Studio",
    body: "Everything here is fictional and for demonstration only.",
    type: "system",
    read: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 48,
  },
];

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  plan: "free" | "pro" | "business";
  projects: number;
  storageMb: number;
  status: "active" | "invited" | "suspended";
  joined: number;
}

export const ADMIN_USERS: AdminUserRow[] = [
  { id: "u1", name: "Ava Thornton", email: "ava@example.com", plan: "pro", projects: 24, storageMb: 340, status: "active", joined: Date.now() - 1000 * 60 * 60 * 24 * 120 },
  { id: "u2", name: "Marcus Vale", email: "marcus@example.com", plan: "business", projects: 58, storageMb: 720, status: "active", joined: Date.now() - 1000 * 60 * 60 * 24 * 200 },
  { id: "u3", name: "Lena Ortiz", email: "lena@example.com", plan: "free", projects: 3, storageMb: 40, status: "invited", joined: Date.now() - 1000 * 60 * 60 * 24 * 5 },
  { id: "u4", name: "Kojo Mensah", email: "kojo@example.com", plan: "pro", projects: 31, storageMb: 410, status: "active", joined: Date.now() - 1000 * 60 * 60 * 24 * 60 },
  { id: "u5", name: "Priya Nair", email: "priya@example.com", plan: "free", projects: 8, storageMb: 96, status: "suspended", joined: Date.now() - 1000 * 60 * 60 * 24 * 30 },
  { id: "u6", name: "Diego Herrera", email: "diego@example.com", plan: "business", projects: 77, storageMb: 890, status: "active", joined: Date.now() - 1000 * 60 * 60 * 24 * 300 },
];

export const ADMIN_STATS = {
  totalUsers: 4820,
  activeToday: 612,
  documentsGenerated: 128400,
  storageUsedGb: 342,
  storageQuotaGb: 1000,
  monthlyGrowth: 18.4,
};
