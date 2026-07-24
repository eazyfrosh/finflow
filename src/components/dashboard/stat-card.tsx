import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  gradient = "from-primary to-accent",
}: {
  label: string;
  value: string;
  change?: number;
  icon: LucideIcon;
  gradient?: string;
}) {
  const positive = (change ?? 0) >= 0;
  return (
    <Card className="relative overflow-hidden p-6 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
            gradient,
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {change !== undefined && (
        <div className="mt-4 flex items-center gap-1.5 text-sm">
          <span
            className={cn(
              "flex items-center gap-0.5 font-medium",
              positive ? "text-emerald-500" : "text-rose-500",
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowDownRight className="h-4 w-4" />
            )}
            {Math.abs(change)}%
          </span>
          <span className="text-muted-foreground">vs last week</span>
        </div>
      )}
      <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-primary/5 blur-2xl" />
    </Card>
  );
}
