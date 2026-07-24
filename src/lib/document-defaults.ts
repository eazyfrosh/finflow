import type { DocumentData, DocumentType } from "./types";
import { DOCUMENT_THEMES } from "./constants";
import { generateReference } from "./utils";

function today(): { date: string; time: string } {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  return { date, time };
}

export function createDefaultDocument(
  type: DocumentType = "payment-confirmation",
): DocumentData {
  const { date, time } = today();
  return {
    brandName: "Nimbus Pay",
    documentType: type,
    senderName: "Ava Thornton",
    recipientName: "Marcus Vale",
    amount: "1250.00",
    currency: "USD",
    date,
    time,
    reference: generateReference(),
    description: "Consulting services — July retainer",
    notes: "Thank you for your business. This is a fictional document.",
    status: "completed",
    showQrCode: true,
    qrValue: "https://finflow.studio/demo/verify",
    logoDataUrl: null,
    theme: DOCUMENT_THEMES[0],
    fontFamily: "var(--font-sans)",
    accentColor: DOCUMENT_THEMES[0].accent,
    fee: "0.00",
    network: "FlowChain (Testnet)",
    walletAddress: "flow1q9x7...demo...k2p4",
  };
}

export const PRESET_SAMPLES: Record<DocumentType, Partial<DocumentData>> = {
  "payment-confirmation": {
    brandName: "Nimbus Pay",
    description: "Consulting services — July retainer",
    amount: "1250.00",
    currency: "USD",
  },
  "crypto-transfer": {
    brandName: "OrbitVault",
    description: "Wallet transfer",
    amount: "0.4821",
    currency: "BTC",
    network: "FlowChain (Testnet)",
    walletAddress: "flow1q9x7...demo...k2p4",
  },
  "wallet-receipt": {
    brandName: "PocketLedger",
    description: "Peer-to-peer transfer",
    amount: "320.00",
    currency: "USDC",
  },
  invoice: {
    brandName: "Brightline Studio",
    description: "Invoice #0042 — Brand identity package",
    amount: "4800.00",
    currency: "EUR",
  },
  "deposit-confirmation": {
    brandName: "Vaultus Bank",
    description: "Deposit to savings",
    amount: "2000.00",
    currency: "GBP",
    status: "completed",
  },
  "withdrawal-confirmation": {
    brandName: "Vaultus Bank",
    description: "ATM withdrawal",
    amount: "500.00",
    currency: "USD",
    status: "completed",
  },
};
