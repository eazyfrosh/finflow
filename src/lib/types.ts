export type DocumentType =
  | "payment-confirmation"
  | "crypto-transfer"
  | "wallet-receipt"
  | "invoice"
  | "deposit-confirmation"
  | "withdrawal-confirmation";

export type DocumentStatus = "completed" | "pending" | "processing" | "failed";

export interface DocumentTheme {
  id: string;
  name: string;
  primary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
}

export interface DocumentData {
  brandName: string;
  documentType: DocumentType;
  senderName: string;
  recipientName: string;
  amount: string;
  currency: string;
  date: string;
  time: string;
  reference: string;
  description: string;
  notes: string;
  status: DocumentStatus;
  showQrCode: boolean;
  qrValue: string;
  logoDataUrl: string | null;
  theme: DocumentTheme;
  fontFamily: string;
  accentColor: string;
  fee?: string;
  network?: string;
  walletAddress?: string;
}

export interface Project {
  id: string;
  name: string;
  documentType: DocumentType;
  data: DocumentData;
  ownerId: string;
  folderId: string | null;
  favorite: boolean;
  thumbnail?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  ownerId: string;
  createdAt: number;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: "info" | "success" | "warning" | "system";
  read: boolean;
  createdAt: number;
}

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  plan?: "free" | "pro" | "business";
  createdAt?: number;
}
