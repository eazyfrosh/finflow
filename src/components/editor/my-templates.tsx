"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  MoreVertical,
  Pencil,
  Copy,
  Trash2,
  Star,
  Wand2,
  FileStack,
  Layers,
  Type,
  FileImage,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { useTemplates } from "@/components/providers/templates-provider";
import { ElementView } from "./element-view";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { exportAsPng, exportAsPdf } from "@/lib/export";
import { formatRelativeTime, slugify, cn } from "@/lib/utils";
import type { EditorTemplate, EditorDoc } from "@/lib/editor/types";

function Thumbnail({ doc }: { doc: EditorDoc }) {
  const scale = 220 / doc.width;
  const bg = doc.background.gradient
    ? `linear-gradient(${doc.background.gradient.angle}deg, ${doc.background.gradient.from}, ${doc.background.gradient.to})`
    : doc.background.color;
  return (
    <div
      className="relative overflow-hidden"
      style={{ width: 220, height: doc.height * scale }}
    >
      <div
        style={{
          width: doc.width,
          height: doc.height,
          background: bg,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        {doc.elements
          .filter((el) => el.visible)
          .map((el) => (
            <div
              key={el.id}
              style={{
                position: "absolute",
                left: el.x,
                top: el.y,
                width: el.w,
                height: el.h,
                opacity: el.opacity,
                overflow: "hidden",
              }}
            >
              <ElementView element={el} />
            </div>
          ))}
      </div>
    </div>
  );
}

export function MyTemplates() {
  const router = useRouter();
  const {
    templates,
    renameTemplate,
    deleteTemplate,
    duplicateTemplate,
    toggleFavorite,
  } = useTemplates();
  const [renameTarget, setRenameTarget] = React.useState<EditorTemplate | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<EditorTemplate | null>(null);
  const [exportTarget, setExportTarget] = React.useState<{
    template: EditorTemplate;
    format: "png" | "pdf";
  } | null>(null);
  const exportRef = React.useRef<HTMLDivElement>(null);

  // Render the template full-size off-screen, then capture it.
  React.useEffect(() => {
    if (!exportTarget) return;
    let cancelled = false;
    const run = async () => {
      // Let the hidden render paint (and any images decode) first.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => setTimeout(r, 120));
      if (cancelled || !exportRef.current) return;
      try {
        const filename = slugify(exportTarget.template.name || "template");
        if (exportTarget.format === "png") {
          await exportAsPng(exportRef.current, filename);
        } else {
          await exportAsPdf(exportRef.current, filename);
        }
        toast.success(`Exported as ${exportTarget.format.toUpperCase()}`);
      } catch (e) {
        toast.error("Export failed", {
          description: e instanceof Error ? e.message : undefined,
        });
      } finally {
        if (!cancelled) setExportTarget(null);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [exportTarget]);

  const open = (id: string) => router.push(`/editor?id=${id}`);

  return (
    <div className="mb-10">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Wand2 className="h-5 w-5 text-primary" /> My Imported Templates
          </h2>
          <p className="text-sm text-muted-foreground">
            Upload a fictional document and turn it into an editable template.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/editor")}>
            <Plus className="h-4 w-4" /> Blank canvas
          </Button>
          <Button variant="outline" onClick={() => router.push("/editor?psd=1")}>
            <Layers className="h-4 w-4" /> Import PSD
          </Button>
          <Button variant="gradient" onClick={() => router.push("/editor?import=1")}>
            <Sparkles className="h-4 w-4" /> AI Import
          </Button>
        </div>
      </div>

      {templates.length === 0 ? (
        <button
          onClick={() => router.push("/editor?import=1")}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border py-12 text-center transition-colors hover:border-primary/40"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white">
            <FileStack className="h-7 w-7" />
          </span>
          <div>
            <p className="font-medium">Import your first template</p>
            <p className="mt-1 text-sm text-muted-foreground">
              PNG, JPG, JPEG or PDF — reconstructed into editable elements with
              OCR &amp; computer vision.
            </p>
          </div>
        </button>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {templates.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="group overflow-hidden rounded-2xl border border-border bg-card card-hover"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => open(t.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      open(t.id);
                    }
                  }}
                  className="relative flex h-40 w-full cursor-pointer items-start justify-center overflow-hidden bg-gradient-to-br from-muted/50 to-muted/10 p-3"
                >
                  <div className="pointer-events-none">
                    <Thumbnail doc={t.doc} />
                  </div>
                  {t.source === "import" && (
                    <Badge variant="default" className="absolute left-2 top-2">
                      <Sparkles className="h-3 w-3" /> Imported
                    </Badge>
                  )}
                  {t.favorite && (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-background/80">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    </span>
                  )}
                  {/* Quick actions on hover — the same actions as the menu,
                      surfaced so they are not hidden behind a small icon. */}
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-background/95 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <QuickAction
                      label="Open"
                      onClick={() => open(t.id)}
                      icon={Pencil}
                    />
                    <QuickAction
                      label="Rename"
                      onClick={() => {
                        setRenameTarget(t);
                        setRenameValue(t.name);
                      }}
                      icon={Type}
                    />
                    <QuickAction
                      label="Duplicate"
                      onClick={() => {
                        duplicateTemplate(t.id);
                        toast.success("Template duplicated");
                      }}
                      icon={Copy}
                    />
                    <QuickAction
                      label="Delete"
                      onClick={() => setDeleteTarget(t)}
                      icon={Trash2}
                      destructive
                    />
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.doc.elements.length} elements ·{" "}
                      {formatRelativeTime(t.updatedAt)}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => open(t.id)}>
                        <Pencil className="h-4 w-4" /> Open in editor
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleFavorite(t.id)}>
                        <Star
                          className={cn(
                            "h-4 w-4",
                            t.favorite && "fill-amber-400 text-amber-400",
                          )}
                        />
                        {t.favorite ? "Unfavorite" : "Favorite"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          duplicateTemplate(t.id);
                          toast.success("Template duplicated");
                        }}
                      >
                        <Copy className="h-4 w-4" /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setRenameTarget(t);
                          setRenameValue(t.name);
                        }}
                      >
                        <Type className="h-4 w-4" /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setExportTarget({ template: t, format: "png" })}
                      >
                        <FileImage className="h-4 w-4" /> Export as PNG
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setExportTarget({ template: t, format: "pdf" })}
                      >
                        <FileText className="h-4 w-4" /> Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        destructive
                        onClick={() => setDeleteTarget(t)}
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={!!renameTarget} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename template</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            className="mt-4"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              onClick={() => {
                if (renameTarget) {
                  renameTemplate(renameTarget.id, renameValue.trim() || renameTarget.name);
                  toast.success("Renamed");
                  setRenameTarget(null);
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete template?</DialogTitle>
            <DialogDescription>
              This permanently deletes &ldquo;{deleteTarget?.name}&rdquo;. This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  deleteTemplate(deleteTarget.id);
                  toast.success("Template deleted");
                  setDeleteTarget(null);
                }
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Off-screen full-size render used for exporting from a card. */}
      {exportTarget && (
        <div
          aria-hidden
          style={{
            position: "fixed",
            left: -100000,
            top: 0,
            pointerEvents: "none",
          }}
        >
          <FullSizeDoc ref={exportRef} doc={exportTarget.template.doc} />
        </div>
      )}
    </div>
  );
}

const FullSizeDoc = React.forwardRef<HTMLDivElement, { doc: EditorDoc }>(
  ({ doc }, ref) => {
    const bg = doc.background.gradient
      ? `linear-gradient(${doc.background.gradient.angle}deg, ${doc.background.gradient.from}, ${doc.background.gradient.to})`
      : doc.background.color;
    return (
      <div
        ref={ref}
        style={{
          position: "relative",
          width: doc.width,
          height: doc.height,
          background: bg,
          overflow: "hidden",
        }}
      >
        {doc.background.referenceImage && doc.background.referenceOpacity > 0 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doc.background.referenceImage}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              opacity: doc.background.referenceOpacity,
            }}
          />
        )}
        {doc.elements
          .filter((el) => el.visible)
          .map((el) => (
            <div
              key={el.id}
              style={{
                position: "absolute",
                left: el.x,
                top: el.y,
                width: el.w,
                height: el.h,
                opacity: el.opacity,
                transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
              }}
            >
              <ElementView element={el} />
            </div>
          ))}
      </div>
    );
  },
);
FullSizeDoc.displayName = "FullSizeDoc";

function QuickAction({
  label,
  onClick,
  icon: Icon,
  destructive,
}: {
  label: string;
  onClick: () => void;
  icon: typeof Pencil;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background/90 text-muted-foreground shadow-sm transition-colors hover:text-foreground",
        destructive
          ? "hover:border-destructive/50 hover:text-destructive"
          : "hover:border-primary/50 hover:text-primary",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}
