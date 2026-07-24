"use client";

import * as React from "react";
import { Upload, X, RefreshCw, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { DocumentData, DocumentStatus } from "@/lib/types";
import {
  CURRENCIES,
  DOCUMENT_TYPES,
  DOCUMENT_THEMES,
  FONT_OPTIONS,
} from "@/lib/constants";
import { generateReference, cn } from "@/lib/utils";

interface DocumentEditorProps {
  data: DocumentData;
  onChange: (data: DocumentData) => void;
}

const STATUSES: DocumentStatus[] = [
  "completed",
  "pending",
  "processing",
  "failed",
];

export function DocumentEditor({ data, onChange }: DocumentEditorProps) {
  const set = <K extends keyof DocumentData>(key: K, value: DocumentData[K]) =>
    onChange({ ...data, [key]: value });

  const isCrypto =
    data.documentType === "crypto-transfer" ||
    data.documentType === "wallet-receipt";

  function onLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo too large", { description: "Please use an image under 2MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set("logoDataUrl", reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <Tabs defaultValue="content" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="content">Content</TabsTrigger>
        <TabsTrigger value="design">Design</TabsTrigger>
        <TabsTrigger value="extras">Extras</TabsTrigger>
      </TabsList>

      {/* CONTENT */}
      <TabsContent value="content" className="space-y-5">
        <div>
          <Label className="mb-2 block">Document type</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DOCUMENT_TYPES.map((d) => (
              <button
                key={d.type}
                onClick={() => set("documentType", d.type)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition-all",
                  data.documentType === d.type
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/40",
                )}
              >
                <d.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{d.short}</span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Brand name">
          <Input
            value={data.brandName}
            onChange={(e) => set("brandName", e.target.value)}
            placeholder="e.g. Nimbus Pay"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={isCrypto ? "From" : "Sender name"}>
            <Input
              value={data.senderName}
              onChange={(e) => set("senderName", e.target.value)}
            />
          </Field>
          <Field label={isCrypto ? "To" : "Recipient name"}>
            <Input
              value={data.recipientName}
              onChange={(e) => set("recipientName", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <Field label="Amount">
              <Input
                value={data.amount}
                onChange={(e) => set("amount", e.target.value)}
                inputMode="decimal"
              />
            </Field>
          </div>
          <Field label="Currency">
            <Select
              value={data.currency}
              onChange={(e) => set("currency", e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Date">
            <Input
              type="date"
              value={data.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </Field>
          <Field label="Time">
            <Input
              type="time"
              value={data.time}
              onChange={(e) => set("time", e.target.value)}
            />
          </Field>
        </div>

        <Field label="Reference number">
          <div className="flex gap-2">
            <Input
              value={data.reference}
              onChange={(e) => set("reference", e.target.value)}
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => set("reference", generateReference())}
              title="Generate new reference"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </Field>

        <Field label="Status">
          <Select
            value={data.status}
            onChange={(e) => set("status", e.target.value as DocumentStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Description">
          <Input
            value={data.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>

        <Field label="Notes">
          <Textarea
            value={data.notes}
            onChange={(e) => set("notes", e.target.value)}
            rows={3}
          />
        </Field>

        {isCrypto && (
          <>
            <Field label="Network">
              <Input
                value={data.network ?? ""}
                onChange={(e) => set("network", e.target.value)}
                placeholder="e.g. FlowChain (Testnet)"
              />
            </Field>
            <Field label="Wallet address">
              <Input
                value={data.walletAddress ?? ""}
                onChange={(e) => set("walletAddress", e.target.value)}
                className="font-mono"
              />
            </Field>
            <Field label="Network fee">
              <Input
                value={data.fee ?? ""}
                onChange={(e) => set("fee", e.target.value)}
                inputMode="decimal"
              />
            </Field>
          </>
        )}
      </TabsContent>

      {/* DESIGN */}
      <TabsContent value="design" className="space-y-6">
        <div>
          <Label className="mb-2 block">Theme</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DOCUMENT_THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  set("theme", t);
                  set("accentColor", t.accent);
                }}
                className={cn(
                  "flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition-all",
                  data.theme.id === t.id
                    ? "border-primary ring-1 ring-primary"
                    : "border-border hover:border-primary/40",
                )}
              >
                <span
                  className="h-5 w-5 rounded-full"
                  style={{
                    background: `linear-gradient(135deg, ${t.primary}, ${t.accent})`,
                  }}
                />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Primary color">
            <ColorInput
              value={data.theme.primary}
              onChange={(v) => set("theme", { ...data.theme, primary: v })}
            />
          </Field>
          <Field label="Accent color">
            <ColorInput
              value={data.accentColor}
              onChange={(v) => set("accentColor", v)}
            />
          </Field>
          <Field label="Background">
            <ColorInput
              value={data.theme.surface}
              onChange={(v) => set("theme", { ...data.theme, surface: v })}
            />
          </Field>
          <Field label="Text color">
            <ColorInput
              value={data.theme.text}
              onChange={(v) => set("theme", { ...data.theme, text: v })}
            />
          </Field>
        </div>

        <Field label="Typography">
          <Select
            value={data.fontFamily}
            onChange={(e) => set("fontFamily", e.target.value)}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </Select>
        </Field>
      </TabsContent>

      {/* EXTRAS */}
      <TabsContent value="extras" className="space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-border p-4">
          <div>
            <p className="text-sm font-medium">Show QR code</p>
            <p className="text-xs text-muted-foreground">
              Display a scannable QR on the document
            </p>
          </div>
          <Switch
            checked={data.showQrCode}
            onCheckedChange={(v) => set("showQrCode", v)}
          />
        </div>

        {data.showQrCode && (
          <Field label="QR code value / URL">
            <Input
              value={data.qrValue}
              onChange={(e) => set("qrValue", e.target.value)}
              placeholder="https://finflow.studio/verify"
            />
          </Field>
        )}

        <div>
          <Label className="mb-2 block">Brand logo</Label>
          {data.logoDataUrl ? (
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.logoDataUrl}
                alt="logo"
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="flex-1 text-sm text-muted-foreground">
                Logo uploaded
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => set("logoDataUrl", null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border p-6 text-center transition-colors hover:border-primary/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <ImageIcon className="h-5 w-5 text-muted-foreground" />
              </span>
              <span className="text-sm font-medium">
                <span className="text-primary">Upload a logo</span> or drag &amp; drop
              </span>
              <span className="text-xs text-muted-foreground">
                PNG, JPG or SVG up to 2MB (use fictional branding only)
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onLogoUpload}
              />
              <Upload className="hidden" />
            </label>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}

function ColorInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-input bg-background/60 px-2 py-1.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
        aria-label="Pick color"
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent font-mono text-xs uppercase outline-none"
      />
    </div>
  );
}
