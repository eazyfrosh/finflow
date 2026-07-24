"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  CheckCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  Settings2,
  Trash2,
  Circle,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SAMPLE_NOTIFICATIONS } from "@/lib/mock-data";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { Notification } from "@/lib/types";

const iconMap = {
  info: { Icon: Info, color: "text-sky-500 bg-sky-500/10" },
  success: { Icon: CheckCircle2, color: "text-emerald-500 bg-emerald-500/10" },
  warning: { Icon: AlertTriangle, color: "text-amber-500 bg-amber-500/10" },
  system: { Icon: Settings2, color: "text-violet-500 bg-violet-500/10" },
};

export default function NotificationsPage() {
  const [items, setItems] = React.useState<Notification[]>(SAMPLE_NOTIFICATIONS);
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  const filtered = items.filter((n) => (filter === "unread" ? !n.read : true));
  const unread = items.filter((n) => !n.read).length;

  const markAllRead = () =>
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id: string) =>
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  const remove = (id: string) =>
    setItems((prev) => prev.filter((n) => n.id !== id));

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={`You have ${unread} unread notification${unread === 1 ? "" : "s"}.`}
      >
        <Button variant="outline" onClick={markAllRead} disabled={unread === 0}>
          <CheckCheck className="h-4 w-4" /> Mark all read
        </Button>
      </PageHeader>

      <div className="mb-6 flex gap-2">
        {(["all", "unread"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium capitalize transition-colors",
              filter === f
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {f} {f === "unread" && unread > 0 && `(${unread})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center">
          <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Bell className="h-8 w-8" />
          </span>
          <h3 className="text-lg font-semibold">You&apos;re all caught up</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No {filter === "unread" ? "unread " : ""}notifications right now.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((n) => {
              const { Icon, color } = iconMap[n.type];
              return (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card
                    className={cn(
                      "group flex items-start gap-4 p-4 transition-colors",
                      !n.read && "border-primary/30 bg-primary/[0.03]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        color,
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{n.title}</p>
                        {!n.read && (
                          <Circle className="h-2 w-2 fill-primary text-primary" />
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {n.body}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      {!n.read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => markRead(n.id)}
                          title="Mark as read"
                        >
                          <CheckCheck className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(n.id)}
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
