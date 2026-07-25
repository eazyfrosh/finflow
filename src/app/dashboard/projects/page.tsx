"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Star,
  MoreVertical,
  Copy,
  Pencil,
  Trash2,
  FolderPlus,
  Folder,
  LayoutGrid,
  List,
  FileText,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DocumentPreview } from "@/components/document/document-preview";
import { useProjects } from "@/components/providers/projects-provider";
import { getDocumentMeta } from "@/lib/constants";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

const FOLDER_COLORS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#0ea5e9"];

export default function ProjectsPage() {
  const router = useRouter();
  const {
    projects,
    folders,
    duplicateProject,
    renameProject,
    deleteProject,
    toggleFavorite,
    moveToFolder,
    createFolder,
    deleteFolder,
  } = useProjects();

  const [query, setQuery] = React.useState("");
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [filter, setFilter] = React.useState<string>("all"); // all | favorites | folderId
  const [renameTarget, setRenameTarget] = React.useState<Project | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<Project | null>(null);
  const [folderOpen, setFolderOpen] = React.useState(false);
  const [folderName, setFolderName] = React.useState("");
  const [folderColor, setFolderColor] = React.useState(FOLDER_COLORS[0]);

  const filtered = projects
    .filter((p) => {
      if (filter === "favorites") return p.favorite;
      if (filter !== "all") return p.folderId === filter;
      return true;
    })
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  function openRename(p: Project) {
    setRenameTarget(p);
    setRenameValue(p.name);
  }

  function confirmRename() {
    if (renameTarget) {
      renameProject(renameTarget.id, renameValue.trim() || renameTarget.name);
      toast.success("Project renamed");
      setRenameTarget(null);
    }
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteProject(deleteTarget.id);
      toast.success("Project deleted");
      setDeleteTarget(null);
    }
  }

  function confirmFolder() {
    if (folderName.trim()) {
      createFolder(folderName.trim(), folderColor);
      toast.success("Folder created");
      setFolderName("");
      setFolderOpen(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="My Projects"
        description={`${projects.length} fictional documents in your studio`}
      >
        <Button variant="outline" onClick={() => setFolderOpen(true)}>
          <FolderPlus className="h-4 w-4" /> New Folder
        </Button>
        <Button variant="outline" asChild>
          <Link href="/editor?import=1">
            <Wand2 className="h-4 w-4" /> AI Import
          </Link>
        </Button>
        <Button variant="gradient" asChild>
          <Link href="/dashboard/generator">
            <Plus className="h-4 w-4" /> New Document
          </Link>
        </Button>
      </PageHeader>

      {/* Controls */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "rounded-md p-1.5",
              view === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground",
            )}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "rounded-md p-1.5",
              view === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground",
            )}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          All ({projects.length})
        </FilterChip>
        <FilterChip
          active={filter === "favorites"}
          onClick={() => setFilter("favorites")}
        >
          <Star className="h-3.5 w-3.5" /> Favorites
        </FilterChip>
        {folders.map((f) => (
          <div key={f.id} className="group relative">
            <FilterChip active={filter === f.id} onClick={() => setFilter(f.id)}>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: f.color }}
              />
              {f.name} ({projects.filter((p) => p.folderId === f.id).length})
            </FilterChip>
            <button
              onClick={() => {
                deleteFolder(f.id);
                if (filter === f.id) setFilter("all");
                toast.success("Folder removed");
              }}
              className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground group-hover:flex"
              aria-label="Delete folder"
            >
              <Trash2 className="h-2.5 w-2.5" />
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <ProjectGridCard
                  project={p}
                  folders={folders}
                  onOpen={() => router.push(`/dashboard/generator?id=${p.id}`)}
                  onFavorite={() => toggleFavorite(p.id)}
                  onDuplicate={() => {
                    duplicateProject(p.id);
                    toast.success("Project duplicated");
                  }}
                  onRename={() => openRename(p)}
                  onDelete={() => setDeleteTarget(p)}
                  onMove={(fid) => moveToFolder(p.id, fid)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          {filtered.map((p, i) => {
            const meta = getDocumentMeta(p.documentType);
            return (
              <div
                key={p.id}
                className={cn(
                  "flex items-center gap-4 p-4 transition-colors hover:bg-accent/5",
                  i !== filtered.length - 1 && "border-b border-border",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                    meta.gradient,
                  )}
                >
                  <meta.icon className="h-5 w-5" />
                </span>
                <button
                  onClick={() => router.push(`/dashboard/generator?id=${p.id}`)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{p.name}</span>
                    {p.favorite && (
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {meta.label} · updated {formatRelativeTime(p.updatedAt)}
                  </span>
                </button>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {p.data.currency}
                </Badge>
                <ProjectMenu
                  project={p}
                  folders={folders}
                  onFavorite={() => toggleFavorite(p.id)}
                  onDuplicate={() => {
                    duplicateProject(p.id);
                    toast.success("Project duplicated");
                  }}
                  onRename={() => openRename(p)}
                  onDelete={() => setDeleteTarget(p)}
                  onMove={(fid) => moveToFolder(p.id, fid)}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Rename dialog */}
      <Dialog open={!!renameTarget} onOpenChange={(o) => !o && setRenameTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
            className="mt-4"
            onKeyDown={(e) => e.key === "Enter" && confirmRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={confirmRename}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;{deleteTarget?.name}&rdquo;.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Folder dialog */}
      <Dialog open={folderOpen} onOpenChange={setFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create folder</DialogTitle>
            <DialogDescription>
              Organize your projects into folders.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div>
              <Label className="mb-1.5 block">Folder name</Label>
              <Input
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="e.g. Client demos"
                autoFocus
              />
            </div>
            <div>
              <Label className="mb-2 block">Color</Label>
              <div className="flex gap-2">
                {FOLDER_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setFolderColor(c)}
                    className={cn(
                      "h-8 w-8 rounded-full transition-transform hover:scale-110",
                      folderColor === c && "ring-2 ring-offset-2 ring-offset-background",
                    )}
                    style={{ background: c, ...(folderColor === c ? { boxShadow: `0 0 0 2px ${c}` } : {}) }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={confirmFolder}>
              <Folder className="h-4 w-4" /> Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border text-muted-foreground hover:border-primary/40",
      )}
    >
      {children}
    </button>
  );
}

function ProjectMenu({
  project,
  folders,
  onFavorite,
  onDuplicate,
  onRename,
  onDelete,
  onMove,
}: {
  project: Project;
  folders: { id: string; name: string; color: string }[];
  onFavorite: () => void;
  onDuplicate: () => void;
  onRename: () => void;
  onDelete: () => void;
  onMove: (folderId: string | null) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Project actions">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onFavorite}>
          <Star
            className={cn(
              "h-4 w-4",
              project.favorite && "fill-amber-400 text-amber-400",
            )}
          />
          {project.favorite ? "Unfavorite" : "Favorite"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDuplicate}>
          <Copy className="h-4 w-4" /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRename}>
          <Pencil className="h-4 w-4" /> Rename
        </DropdownMenuItem>
        {folders.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Move to folder</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onMove(null)}>
              <Folder className="h-4 w-4" /> No folder
            </DropdownMenuItem>
            {folders.map((f) => (
              <DropdownMenuItem key={f.id} onClick={() => onMove(f.id)}>
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ background: f.color }}
                />
                {f.name}
              </DropdownMenuItem>
            ))}
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onClick={onDelete}>
          <Trash2 className="h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProjectGridCard({
  project,
  folders,
  onOpen,
  onFavorite,
  onDuplicate,
  onRename,
  onDelete,
  onMove,
}: {
  project: Project;
  folders: { id: string; name: string; color: string }[];
  onOpen: () => void;
  onFavorite: () => void;
  onDuplicate: () => void;
  onRename: () => void;
  onDelete: () => void;
  onMove: (folderId: string | null) => void;
}) {
  const meta = getDocumentMeta(project.documentType);
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card card-hover">
      <button
        onClick={onOpen}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-muted/50 to-muted/10 p-4"
      >
        <div className="scale-[0.62] transition-transform group-hover:scale-[0.66]">
          <DocumentPreview data={project.data} />
        </div>
        {project.favorite && (
          <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-background/80 backdrop-blur">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </span>
        )}
      </button>
      <div className="flex items-center gap-3 p-4">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white",
            meta.gradient,
          )}
        >
          <meta.icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{project.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatRelativeTime(project.updatedAt)}
          </p>
        </div>
        <ProjectMenu
          project={project}
          folders={folders}
          onFavorite={onFavorite}
          onDuplicate={onDuplicate}
          onRename={onRename}
          onDelete={onDelete}
          onMove={onMove}
        />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileText className="h-8 w-8" />
      </span>
      <h3 className="text-lg font-semibold">No projects found</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Try a different search or filter, or create a brand new fictional
        document to get started.
      </p>
      <Button variant="gradient" className="mt-6" asChild>
        <Link href="/dashboard/generator">
          <Plus className="h-4 w-4" /> Create document
        </Link>
      </Button>
    </div>
  );
}
