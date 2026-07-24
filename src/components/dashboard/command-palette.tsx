"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, ArrowRight, Plus } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MAIN_NAV, ACCOUNT_NAV } from "./nav-config";
import { useProjects } from "@/components/providers/projects-provider";
import { getDocumentMeta } from "@/lib/constants";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { projects } = useProjects();
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const q = query.toLowerCase().trim();
  const navResults = [...MAIN_NAV, ...ACCOUNT_NAV].filter((n) =>
    n.label.toLowerCase().includes(q),
  );
  const projectResults = projects
    .filter((p) => p.name.toLowerCase().includes(q))
    .slice(0, 5);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects and pages…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          <button
            onClick={() => go("/dashboard/generator")}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-accent/10"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Plus className="h-4 w-4" />
            </span>
            <span className="flex-1 text-left font-medium">
              Create new document
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </button>

          {projectResults.length > 0 && (
            <div className="mt-2">
              <p className="px-3 py-1 text-[11px] font-semibold uppercase text-muted-foreground">
                Projects
              </p>
              {projectResults.map((p) => {
                const Icon = getDocumentMeta(p.documentType).icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => go(`/dashboard/generator?id=${p.id}`)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-accent/10"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-left">{p.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {navResults.length > 0 && (
            <div className="mt-2">
              <p className="px-3 py-1 text-[11px] font-semibold uppercase text-muted-foreground">
                Pages
              </p>
              {navResults.map((n) => (
                <button
                  key={n.href}
                  onClick={() => go(n.href)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-accent/10"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                    <n.icon className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-left">{n.label}</span>
                </button>
              ))}
            </div>
          )}

          {q && projectResults.length === 0 && navResults.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
              <FileText className="h-6 w-6" />
              No results for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
