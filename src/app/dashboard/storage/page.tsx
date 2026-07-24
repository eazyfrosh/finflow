"use client";

import {
  HardDrive,
  FileImage,
  FileText,
  ImageIcon,
  Trash2,
  Database,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProjects } from "@/components/providers/projects-provider";
import { bytesToSize, formatRelativeTime, cn } from "@/lib/utils";
import { getDocumentMeta } from "@/lib/constants";

const QUOTA = 1024; // MB
const USED = 620;

const breakdown = [
  { label: "Documents", value: 320, color: "#6366f1", icon: FileText },
  { label: "Exports (PNG)", value: 180, color: "#22d3ee", icon: FileImage },
  { label: "Logos & assets", value: 84, color: "#f59e0b", icon: ImageIcon },
  { label: "Metadata", value: 36, color: "#10b981", icon: Database },
];

export default function StoragePage() {
  const { projects } = useProjects();
  const percent = (USED / QUOTA) * 100;

  const largest = [...projects]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5)
    .map((p, i) => ({ ...p, size: (48 - i * 6) * 1024 * 1024 }));

  return (
    <div>
      <PageHeader
        title="Storage"
        description="Monitor your studio storage usage (demo data)."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Storage usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex items-end justify-between">
              <div>
                <span className="font-display text-3xl font-bold">
                  {bytesToSize(USED * 1024 * 1024)}
                </span>
                <span className="text-muted-foreground">
                  {" "}
                  / {bytesToSize(QUOTA * 1024 * 1024)}
                </span>
              </div>
              <Badge variant={percent > 80 ? "warning" : "default"}>
                {percent.toFixed(0)}% used
              </Badge>
            </div>
            <Progress value={percent} className="h-3" />
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {breakdown.map((b) => (
                <div key={b.label} className="rounded-xl border border-border p-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                      style={{ background: b.color }}
                    >
                      <b.icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold">
                    {bytesToSize(b.value * 1024 * 1024)}
                  </p>
                  <p className="text-xs text-muted-foreground">{b.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between bg-gradient-to-br from-primary/10 to-accent/5">
          <CardHeader>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <HardDrive className="h-6 w-6" />
            </span>
            <CardTitle className="mt-4">Need more space?</CardTitle>
            <p className="text-sm text-muted-foreground">
              Upgrade to Pro for 10 GB of storage and unlimited projects.
            </p>
          </CardHeader>
          <CardContent>
            <Button variant="gradient" className="w-full">
              Upgrade storage
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Largest files</CardTitle>
          <Button variant="ghost" size="sm">
            <Trash2 className="h-4 w-4" /> Clear cache
          </Button>
        </CardHeader>
        <CardContent className="space-y-1">
          {largest.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No files yet.
            </p>
          )}
          {largest.map((f) => {
            const meta = getDocumentMeta(f.documentType);
            return (
              <div
                key={f.id}
                className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-accent/5"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                    meta.gradient,
                  )}
                >
                  <meta.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{f.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {meta.label} · {formatRelativeTime(f.updatedAt)}
                  </p>
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {bytesToSize(f.size)}
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
