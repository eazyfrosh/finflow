"use client";

import {
  FileText,
  Download,
  TrendingUp,
  Users,
  Eye,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { BarChart, DonutChart, Sparkline } from "@/components/dashboard/charts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ANALYTICS_SERIES, DOC_TYPE_DISTRIBUTION } from "@/lib/mock-data";
import { getDocumentMeta } from "@/lib/constants";
import { useProjects } from "@/components/providers/projects-provider";
import { cn } from "@/lib/utils";

const topDocs = [
  { type: "payment-confirmation" as const, views: 1240, trend: [8, 12, 9, 15, 18, 14, 22] },
  { type: "crypto-transfer" as const, views: 980, trend: [5, 8, 12, 10, 14, 16, 19] },
  { type: "invoice" as const, views: 760, trend: [10, 9, 11, 8, 12, 15, 13] },
  { type: "wallet-receipt" as const, views: 540, trend: [4, 6, 5, 8, 7, 9, 11] },
];

export default function AnalyticsPage() {
  const { projects } = useProjects();

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Track how your fictional documents perform (demo data)."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Documents"
          value={String(projects.length + 124)}
          change={14}
          icon={FileText}
          gradient="from-violet-500 to-indigo-500"
        />
        <StatCard
          label="Total Exports"
          value="1,284"
          change={9}
          icon={Download}
          gradient="from-emerald-500 to-teal-500"
        />
        <StatCard
          label="Preview Views"
          value="8.2k"
          change={21}
          icon={Eye}
          gradient="from-amber-500 to-orange-500"
        />
        <StatCard
          label="Engagement"
          value="94%"
          change={3}
          icon={TrendingUp}
          gradient="from-sky-500 to-cyan-500"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Weekly performance</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Documents created vs exported
              </p>
            </div>
            <Badge variant="success">
              <TrendingUp className="h-3 w-3" /> +14%
            </Badge>
          </CardHeader>
          <CardContent>
            <BarChart data={ANALYTICS_SERIES} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By document type</CardTitle>
          </CardHeader>
          <CardContent>
            <DonutChart data={DOC_TYPE_DISTRIBUTION} size={150} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top performing templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topDocs.map((d) => {
              const meta = getDocumentMeta(d.type);
              return (
                <div key={d.type} className="flex items-center gap-4">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                      meta.gradient,
                    )}
                  >
                    <meta.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{meta.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.views.toLocaleString()} views
                    </p>
                  </div>
                  <div className="h-8 w-24">
                    <Sparkline values={d.trend} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audience</CardTitle>
            <p className="text-sm text-muted-foreground">
              Where your demos are viewed
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Direct", value: 42, icon: Users },
              { label: "Design tools", value: 28, icon: Eye },
              { label: "Documentation", value: 18, icon: FileText },
              { label: "Other", value: 12, icon: TrendingUp },
            ].map((s) => (
              <div key={s.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <s.icon className="h-4 w-4 text-muted-foreground" />
                    {s.label}
                  </span>
                  <span className="font-medium">{s.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                    style={{ width: `${s.value}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
