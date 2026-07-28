"use client";

import * as React from "react";
import { toast } from "sonner";
import { useAuth } from "./auth-provider";
import type { EditorDoc, EditorTemplate } from "@/lib/editor/types";
import { newId } from "@/lib/editor/types";
import { idbGet, idbSet, migrateFromLocalStorage } from "@/lib/editor/idb-store";

interface TemplatesContextValue {
  templates: EditorTemplate[];
  loading: boolean;
  saveTemplate: (
    name: string,
    doc: EditorDoc,
    source: "import" | "blank",
    existingId?: string,
  ) => EditorTemplate;
  getTemplate: (id: string) => EditorTemplate | undefined;
  renameTemplate: (id: string, name: string) => void;
  deleteTemplate: (id: string) => void;
  toggleFavorite: (id: string) => void;
  duplicateTemplate: (id: string) => void;
}

const TemplatesContext = React.createContext<TemplatesContextValue | null>(null);

function key(uid: string) {
  return `finflow.templates.${uid}`;
}

export function TemplatesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [templates, setTemplates] = React.useState<EditorTemplate[]>([]);
  const [loading, setLoading] = React.useState(true);
  // Latest list, for callbacks that must not close over a stale render.
  const templatesRef = React.useRef(templates);
  templatesRef.current = templates;

  React.useEffect(() => {
    if (!user) {
      setTemplates([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      const k = key(user.uid);
      let list = await idbGet<EditorTemplate[]>(k);
      if (list === null) {
        // First run after the move to IndexedDB.
        list = await migrateFromLocalStorage<EditorTemplate[]>(k);
      }
      if (!cancelled) {
        setTemplates(Array.isArray(list) ? list : []);
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  /**
   * Write through to storage. A failed write used to be swallowed, so the UI
   * would show a change (a delete, say) that never reached disk and reverted
   * on reload — surface it instead.
   */
  const persist = React.useCallback(
    (next: EditorTemplate[]) => {
      const previous = templatesRef.current;
      setTemplates(next);
      if (!user) return;
      idbSet(key(user.uid), next).catch((e: unknown) => {
        setTemplates(previous);
        toast.error("Couldn't save your changes", {
          description:
            e instanceof Error
              ? e.message
              : "Browser storage rejected the write.",
        });
      });
    },
    [user],
  );

  const saveTemplate = React.useCallback(
    (
      name: string,
      doc: EditorDoc,
      source: "import" | "blank",
      existingId?: string,
    ) => {
      const now = Date.now();
      const current = templatesRef.current;
      let saved: EditorTemplate;
      if (existingId && current.some((t) => t.id === existingId)) {
        saved = {
          ...(current.find((t) => t.id === existingId) as EditorTemplate),
          name,
          doc,
          updatedAt: now,
        };
        persist(current.map((t) => (t.id === existingId ? saved : t)));
      } else {
        saved = {
          id: existingId ?? newId(),
          name,
          doc,
          ownerId: user?.uid ?? "anon",
          favorite: false,
          source,
          createdAt: now,
          updatedAt: now,
        };
        persist([saved, ...current]);
      }
      return saved;
    },
    [persist, user],
  );

  const getTemplate = React.useCallback(
    (id: string) => templatesRef.current.find((t) => t.id === id),
    [],
  );

  const renameTemplate = React.useCallback(
    (id: string, name: string) => {
      persist(
        templatesRef.current.map((t) =>
          t.id === id ? { ...t, name, updatedAt: Date.now() } : t,
        ),
      );
    },
    [persist],
  );

  const deleteTemplate = React.useCallback(
    (id: string) => {
      persist(templatesRef.current.filter((t) => t.id !== id));
    },
    [persist],
  );

  const toggleFavorite = React.useCallback(
    (id: string) => {
      persist(
        templatesRef.current.map((t) =>
          t.id === id ? { ...t, favorite: !t.favorite } : t,
        ),
      );
    },
    [persist],
  );

  const duplicateTemplate = React.useCallback(
    (id: string) => {
      const t = templatesRef.current.find((x) => x.id === id);
      if (!t) return;
      const now = Date.now();
      const copy: EditorTemplate = {
        ...t,
        id: newId(),
        name: `${t.name} (copy)`,
        favorite: false,
        createdAt: now,
        updatedAt: now,
      };
      persist([copy, ...templatesRef.current]);
    },
    [persist],
  );

  const value = React.useMemo(
    () => ({
      templates,
      loading,
      saveTemplate,
      getTemplate,
      renameTemplate,
      deleteTemplate,
      toggleFavorite,
      duplicateTemplate,
    }),
    [
      templates,
      loading,
      saveTemplate,
      getTemplate,
      renameTemplate,
      deleteTemplate,
      toggleFavorite,
      duplicateTemplate,
    ],
  );

  return (
    <TemplatesContext.Provider value={value}>
      {children}
    </TemplatesContext.Provider>
  );
}

export function useTemplates() {
  const ctx = React.useContext(TemplatesContext);
  if (!ctx) throw new Error("useTemplates must be used within <TemplatesProvider>");
  return ctx;
}
