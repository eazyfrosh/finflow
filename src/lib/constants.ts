import {
  Receipt,
  Bitcoin,
  Wallet,
  FileText,
  ArrowDownToLine,
  ArrowUpFromLine,
  type LucideIcon,
} from "lucide-react";
import type { DocumentType, DocumentTheme } from "./types";

export const APP_NAME = "FinFlow Studio";
export const APP_TAGLINE = "Design fictional fintech documents in minutes.";

export interface DocumentMeta {
  type: DocumentType;
  label: string;
  short: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
}

export const DOCUMENT_TYPES: DocumentMeta[] = [
  {
    type: "payment-confirmation",
    label: "Payment Confirmation",
    short: "Payment",
    description: "A polished confirmation screen for a completed payment.",
    icon: Receipt,
    gradient: "from-violet-500 to-indigo-500",
  },
  {
    type: "crypto-transfer",
    label: "Crypto Transfer",
    short: "Crypto",
    description: "On-chain style transfer receipt with network details.",
    icon: Bitcoin,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    type: "wallet-receipt",
    label: "Wallet Receipt",
    short: "Wallet",
    description: "A minimalist wallet-to-wallet transaction receipt.",
    icon: Wallet,
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    type: "invoice",
    label: "Invoice",
    short: "Invoice",
    description: "A clean, itemized invoice for billing demonstrations.",
    icon: FileText,
    gradient: "from-sky-500 to-cyan-500",
  },
  {
    type: "deposit-confirmation",
    label: "Deposit Confirmation",
    short: "Deposit",
    description: "Confirmation for funds added to an account.",
    icon: ArrowDownToLine,
    gradient: "from-green-500 to-emerald-500",
  },
  {
    type: "withdrawal-confirmation",
    label: "Withdrawal Confirmation",
    short: "Withdrawal",
    description: "Confirmation for funds withdrawn from an account.",
    icon: ArrowUpFromLine,
    gradient: "from-rose-500 to-pink-500",
  },
];

export function getDocumentMeta(type: DocumentType): DocumentMeta {
  return DOCUMENT_TYPES.find((d) => d.type === type) ?? DOCUMENT_TYPES[0];
}

export const CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CAD",
  "AUD",
  "NGN",
  "BTC",
  "ETH",
  "USDT",
  "USDC",
  "SOL",
];

/**
 * Font choices offered in the editor.
 *
 * The first three are bundled web fonts loaded via next/font. Arial, Times New
 * Roman and Courier New are proprietary system fonts — they are referenced as
 * stacks rather than embedded, so they render using the viewer's locally
 * installed copy and fall back to a metric-compatible open alternative
 * (Liberation / Nimbus) or a generic family when unavailable.
 */
export const FONT_OPTIONS = [
  { label: "Inter (Sans)", value: "var(--font-sans)" },
  { label: "Space Grotesk (Display)", value: "var(--font-display)" },
  { label: "JetBrains Mono", value: "var(--font-mono)" },
  { label: "Georgia (Serif)", value: "Georgia, serif" },
  {
    label: "Arial",
    value: "Arial, 'Liberation Sans', 'Helvetica Neue', Helvetica, sans-serif",
  },
  {
    label: "Times New Roman",
    value: "'Times New Roman', 'Liberation Serif', 'Nimbus Roman', Times, serif",
  },
];

export const DOCUMENT_THEMES: DocumentTheme[] = [
  {
    id: "midnight",
    name: "Midnight",
    primary: "#6366f1",
    accent: "#22d3ee",
    background: "#0b1020",
    surface: "#141b30",
    text: "#f8fafc",
    muted: "#94a3b8",
  },
  {
    id: "aurora",
    name: "Aurora",
    primary: "#8b5cf6",
    accent: "#ec4899",
    background: "#faf5ff",
    surface: "#ffffff",
    text: "#1e1b4b",
    muted: "#7c7c99",
  },
  {
    id: "emerald",
    name: "Emerald",
    primary: "#10b981",
    accent: "#0ea5e9",
    background: "#f0fdf4",
    surface: "#ffffff",
    text: "#052e16",
    muted: "#5b7a63",
  },
  {
    id: "sunset",
    name: "Sunset",
    primary: "#f59e0b",
    accent: "#ef4444",
    background: "#1c1310",
    surface: "#2a1d17",
    text: "#fff7ed",
    muted: "#c4a68f",
  },
  {
    id: "mono",
    name: "Mono",
    primary: "#0f172a",
    accent: "#64748b",
    background: "#f8fafc",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#64748b",
  },
  {
    id: "royal",
    name: "Royal",
    primary: "#2563eb",
    accent: "#7c3aed",
    background: "#0a0f1f",
    surface: "#111a33",
    text: "#eef2ff",
    muted: "#8b9dc4",
  },
];

export const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  // In demo mode with no configured admins, allow the demo account.
  if (ADMIN_EMAILS.length === 0) return true;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}
