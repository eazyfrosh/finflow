"use client";

import * as React from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import type { DocumentData, DocumentStatus } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { getDocumentMeta } from "@/lib/constants";

const statusConfig: Record<
  DocumentStatus,
  { label: string; color: string; Icon: typeof CheckCircle2 }
> = {
  completed: { label: "Completed", color: "#10b981", Icon: CheckCircle2 },
  pending: { label: "Pending", color: "#f59e0b", Icon: Clock },
  processing: { label: "Processing", color: "#3b82f6", Icon: Loader2 },
  failed: { label: "Failed", color: "#ef4444", Icon: XCircle },
};

function Row({
  label,
  value,
  color,
  muted,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  color: string;
  muted: string;
  mono?: boolean;
}) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-[13px] font-medium" style={{ color: muted }}>
        {label}
      </span>
      <span
        className="text-right text-[13px] font-semibold"
        style={{ color, fontFamily: mono ? "var(--font-mono)" : undefined }}
      >
        {value}
      </span>
    </div>
  );
}

interface DocumentPreviewProps {
  data: DocumentData;
  className?: string;
}

export const DocumentPreview = React.forwardRef<
  HTMLDivElement,
  DocumentPreviewProps
>(({ data, className }, ref) => {
  const meta = getDocumentMeta(data.documentType);
  const theme = data.theme;
  const accent = data.accentColor || theme.accent;
  const status = statusConfig[data.status];
  const isCrypto =
    data.documentType === "crypto-transfer" ||
    data.documentType === "wallet-receipt";
  const isInvoice = data.documentType === "invoice";

  const divider = `1px solid ${theme.muted}22`;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        width: "100%",
        maxWidth: 420,
        margin: "0 auto",
        borderRadius: 24,
        overflow: "hidden",
        background: theme.surface,
        color: theme.text,
        fontFamily: data.fontFamily,
        boxShadow:
          "0 24px 60px -18px rgba(2,6,23,0.45), 0 0 0 1px rgba(148,163,184,0.12)",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg, ${theme.primary}, ${accent})`,
          padding: "24px 24px 26px",
          color: "#fff",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {data.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.logoDataUrl}
                alt=""
                style={{
                  height: 40,
                  width: 40,
                  borderRadius: 12,
                  objectFit: "cover",
                  background: "rgba(255,255,255,0.15)",
                }}
              />
            ) : (
              <div
                style={{
                  height: 40,
                  width: 40,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {data.brandName?.[0] ?? "F"}
              </div>
            )}
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.1 }}>
                {data.brandName || "Brand Name"}
              </div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>{meta.label}</div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              background: "rgba(255,255,255,0.18)",
              padding: "5px 10px",
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 600,
            }}
          >
            <status.Icon size={13} />
            {status.label}
          </div>
        </div>

        {/* Amount hero */}
        <div style={{ marginTop: 22, textAlign: "center" }}>
          <div style={{ fontSize: 11, opacity: 0.8, letterSpacing: 0.4 }}>
            {isInvoice ? "AMOUNT DUE" : "AMOUNT"}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              marginTop: 4,
              letterSpacing: -0.5,
            }}
          >
            {formatCurrency(data.amount, data.currency)}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "20px 24px 8px" }}>
        {/* Sender -> Recipient */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            padding: "12px 14px",
            borderRadius: 14,
            background: `${theme.primary}0f`,
            marginBottom: 6,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10, color: theme.muted }}>
              {isCrypto ? "FROM" : "SENDER"}
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {data.senderName || "—"}
            </div>
          </div>
          <div
            style={{
              height: 26,
              width: 26,
              borderRadius: 999,
              background: accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ArrowRight size={14} color="#fff" />
          </div>
          <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
            <div style={{ fontSize: 10, color: theme.muted }}>
              {isCrypto ? "TO" : "RECIPIENT"}
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {data.recipientName || "—"}
            </div>
          </div>
        </div>

        {/* Details */}
        <div style={{ borderTop: divider, marginTop: 6 }}>
          <Row label="Reference" value={data.reference} color={theme.text} muted={theme.muted} mono />
          <div style={{ borderTop: divider }} />
          <Row
            label="Date & Time"
            value={`${data.date}${data.time ? ` · ${data.time}` : ""}`}
            color={theme.text}
            muted={theme.muted}
          />
          {data.description && (
            <>
              <div style={{ borderTop: divider }} />
              <Row label="Description" value={data.description} color={theme.text} muted={theme.muted} />
            </>
          )}
          {isCrypto && (
            <>
              <div style={{ borderTop: divider }} />
              <Row label="Network" value={data.network} color={theme.text} muted={theme.muted} />
              <div style={{ borderTop: divider }} />
              <Row label="Wallet" value={data.walletAddress} color={theme.text} muted={theme.muted} mono />
            </>
          )}
          {data.fee && parseFloat(data.fee) > 0 && (
            <>
              <div style={{ borderTop: divider }} />
              <Row
                label="Network Fee"
                value={formatCurrency(data.fee, data.currency)}
                color={theme.text}
                muted={theme.muted}
              />
            </>
          )}
        </div>

        {/* QR + notes */}
        {(data.showQrCode || data.notes) && (
          <div
            style={{
              display: "flex",
              gap: 16,
              alignItems: "center",
              marginTop: 14,
              paddingTop: 16,
              borderTop: divider,
            }}
          >
            {data.showQrCode && (
              <div
                style={{
                  background: "#fff",
                  padding: 8,
                  borderRadius: 12,
                  flexShrink: 0,
                }}
              >
                <QRCodeSVG
                  value={data.qrValue || "https://finflow.studio"}
                  size={72}
                  level="M"
                  fgColor={theme.primary}
                  bgColor="#ffffff"
                />
              </div>
            )}
            {data.notes && (
              <p
                style={{
                  fontSize: 11.5,
                  lineHeight: 1.5,
                  color: theme.muted,
                  margin: 0,
                }}
              >
                {data.notes}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: 12,
          padding: "12px 24px",
          borderTop: divider,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          fontSize: 10.5,
          color: theme.muted,
          background: `${theme.primary}08`,
        }}
      >
        <ShieldCheck size={13} />
        Fictional document · Generated with FinFlow Studio for demo purposes
      </div>
    </div>
  );
});

DocumentPreview.displayName = "DocumentPreview";
