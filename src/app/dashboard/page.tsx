"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  HardDrive,
  Star,
  Plus,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { BarChart, DonutChart } from "@/components/dashboard/charts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { useProjects } from "@/components/providers/projects-provider";
import { ANALYTICS_SERIES, DOC_TYPE_DISTRIBUTION } from "@/lib/mock-data";
import { getDocumentMeta, DOCUMENT_TYPES } from "@/lib/constants";
import { formatRelativeTime, bytesToSize, cn } from "@/lib/utils";

export default function OverviewPage() {
  const { user } = useAuth();
  const { projects } = useProjects();

  const favorites = projects.filter((p) => p.favorite).length;
  const recent = [...projects]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);

  const firstName = user?.displayName?.split(" ")[0] ?? "there";

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName} 👋`}
        description="Here's what's happening in your studio today."
      >
        <Button variant="gradient" asChild>
          <Link href="/dashboard/generator">
            <Plus className="h-4 w-4" /> New Document
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Projects"
          value={String(projects.length)}
          change={12}
          icon={FileText}
          gradient="from-violet-500 to-indigo-500"
        />
        <StatCard
          label="Exports"
          value="148"
          change={8}
          icon={Download}
          gradient="from-emerald-500 to-teal-500"
        />
        <StatCard
          label="Favorites"
          value={String(favorites)}
          change={4}
          icon={Star}
          gradient="from-amber-500 to-orange-500"
        />
        <StatCard
          label="Storage Used"
          value={bytesToSize(620 * 1024 * 1024)}
          change={-3}
          icon={HardDrive}
          gradient="from-sky-500 to-cyan-500"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Activity this week</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Documents created and exported
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Created
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Exported
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <BarChart data={ANALYTICS_SERIES} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document types</CardTitle>
            <p className="text-sm text-muted-foreground">Distribution</p>
          </CardHeader>
          <CardContent>
            <DonutChart data={DOC_TYPE_DISTRIBUTION} size={160} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recent projects</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/projects">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {recent.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No projects yet. Create your first document!
              </div>
            )}
            {recent.map((p, i) => {
              const meta = getDocumentMeta(p.documentType);
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={`/dashboard/generator?id=${p.id}`}
                    className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-accent/10"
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
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        {p.favorite && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {meta.label} · {formatRelativeTime(p.updatedAt)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader>
            <CardTitle>Quick start</CardTitle>
            <p className="text-sm text-muted-foreground">
              Create from a template
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {DOCUMENT_TYPES.slice(0, 4).map((d) => (
              <Link
                key={d.type}
                href={`/dashboard/generator?type=${d.type}`}
                className="flex items-center gap-3 rounded-xl border border-border p-2.5 transition-colors hover:border-primary/40"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-white",
                    d.gradient,
                  )}
                >
                  <d.icon className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm font-medium">{d.label}</span>
                <Plus className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
            <div className="mt-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/5 p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="h-4 w-4 text-primary" /> Pro tip
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Press <kbd className="rounded bg-muted px-1">⌘K</kbd> to quickly
                search anywhere.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
