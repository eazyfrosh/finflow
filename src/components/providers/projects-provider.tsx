"use client";

import * as React from "react";
import { useAuth } from "./auth-provider";
import type { Project, Folder, DocumentData } from "@/lib/types";
import { createDefaultDocument } from "@/lib/document-defaults";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

interface ProjectsContextValue {
  projects: Project[];
  folders: Folder[];
  loading: boolean;
  saveProject: (
    name: string,
    data: DocumentData,
    existingId?: string,
  ) => Project;
  duplicateProject: (id: string) => void;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  toggleFavorite: (id: string) => void;
  moveToFolder: (id: string, folderId: string | null) => void;
  createFolder: (name: string, color: string) => void;
  deleteFolder: (id: string) => void;
  getProject: (id: string) => Project | undefined;
}

const ProjectsContext = React.createContext<ProjectsContextValue | null>(null);

function storageKey(uid: string) {
  return `finflow.projects.${uid}`;
}
function foldersKey(uid: string) {
  return `finflow.folders.${uid}`;
}

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

function seedProjects(ownerId: string): Project[] {
  const now = Date.now();
  const types: DocumentData["documentType"][] = [
    "payment-confirmation",
    "crypto-transfer",
    "invoice",
  ];
  const names = ["July Retainer", "OrbitVault Transfer", "Brightline Invoice"];
  return types.map((t, i) => {
    const data = createDefaultDocument(t);
    return {
      id: uid(),
      name: names[i],
      documentType: t,
      data,
      ownerId,
      folderId: null,
      favorite: i === 0,
      createdAt: now - i * 86400000,
      updatedAt: now - i * 3600000,
    };
  });
}

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [folders, setFolders] = React.useState<Folder[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Load
  React.useEffect(() => {
    if (!user) {
      setProjects([]);
      setFolders([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const rawP = localStorage.getItem(storageKey(user!.uid));
        const rawF = localStorage.getItem(foldersKey(user!.uid));
        let loadedProjects: Project[] = rawP ? JSON.parse(rawP) : [];
        const loadedFolders: Folder[] = rawF ? JSON.parse(rawF) : [];

        if (isFirebaseConfigured && db) {
          try {
            const snap = await getDocs(
              query(collection(db, "projects"), where("ownerId", "==", user!.uid)),
            );
            if (!snap.empty) {
              loadedProjects = snap.docs.map((d) => d.data() as Project);
            }
          } catch {
            /* fall back to local */
          }
        }

        if (loadedProjects.length === 0 && !rawP) {
          loadedProjects = seedProjects(user!.uid);
          localStorage.setItem(
            storageKey(user!.uid),
            JSON.stringify(loadedProjects),
          );
        }
        if (!cancelled) {
          setProjects(loadedProjects);
          setFolders(loadedFolders);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const persist = React.useCallback(
    (next: Project[]) => {
      if (!user) return;
      setProjects(next);
      try {
        localStorage.setItem(storageKey(user.uid), JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [user],
  );

  const persistFolders = React.useCallback(
    (next: Folder[]) => {
      if (!user) return;
      setFolders(next);
      try {
        localStorage.setItem(foldersKey(user.uid), JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [user],
  );

  const writeThrough = React.useCallback(async (p: Project) => {
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, "projects", p.id), p);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const saveProject = React.useCallback(
    (name: string, data: DocumentData, existingId?: string) => {
      const now = Date.now();
      let saved: Project;
      if (existingId) {
        const existing = projects.find((p) => p.id === existingId);
        saved = {
          ...(existing as Project),
          name,
          data,
          documentType: data.documentType,
          updatedAt: now,
        };
        persist(projects.map((p) => (p.id === existingId ? saved : p)));
      } else {
        saved = {
          id: uid(),
          name,
          documentType: data.documentType,
          data,
          ownerId: user?.uid ?? "anon",
          folderId: null,
          favorite: false,
          createdAt: now,
          updatedAt: now,
        };
        persist([saved, ...projects]);
      }
      void writeThrough(saved);
      return saved;
    },
    [projects, persist, user, writeThrough],
  );

  const duplicateProject = React.useCallback(
    (id: string) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return;
      const now = Date.now();
      const copy: Project = {
        ...p,
        id: uid(),
        name: `${p.name} (copy)`,
        favorite: false,
        createdAt: now,
        updatedAt: now,
      };
      persist([copy, ...projects]);
      void writeThrough(copy);
    },
    [projects, persist, writeThrough],
  );

  const renameProject = React.useCallback(
    (id: string, name: string) => {
      persist(
        projects.map((p) =>
          p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
        ),
      );
    },
    [projects, persist],
  );

  const deleteProject = React.useCallback(
    (id: string) => {
      persist(projects.filter((p) => p.id !== id));
      if (isFirebaseConfigured && db) {
        deleteDoc(doc(db, "projects", id)).catch(() => {});
      }
    },
    [projects, persist],
  );

  const toggleFavorite = React.useCallback(
    (id: string) => {
      persist(
        projects.map((p) =>
          p.id === id ? { ...p, favorite: !p.favorite } : p,
        ),
      );
    },
    [projects, persist],
  );

  const moveToFolder = React.useCallback(
    (id: string, folderId: string | null) => {
      persist(projects.map((p) => (p.id === id ? { ...p, folderId } : p)));
    },
    [projects, persist],
  );

  const createFolder = React.useCallback(
    (name: string, color: string) => {
      const folder: Folder = {
        id: uid(),
        name,
        color,
        ownerId: user?.uid ?? "anon",
        createdAt: Date.now(),
      };
      persistFolders([...folders, folder]);
    },
    [folders, persistFolders, user],
  );

  const deleteFolder = React.useCallback(
    (id: string) => {
      persistFolders(folders.filter((f) => f.id !== id));
      persist(
        projects.map((p) =>
          p.folderId === id ? { ...p, folderId: null } : p,
        ),
      );
    },
    [folders, persistFolders, projects, persist],
  );

  const getProject = React.useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects],
  );

  const value = React.useMemo(
    () => ({
      projects,
      folders,
      loading,
      saveProject,
      duplicateProject,
      renameProject,
      deleteProject,
      toggleFavorite,
      moveToFolder,
      createFolder,
      deleteFolder,
      getProject,
    }),
    [
      projects,
      folders,
      loading,
      saveProject,
      duplicateProject,
      renameProject,
      deleteProject,
      toggleFavorite,
      moveToFolder,
      createFolder,
      deleteFolder,
      getProject,
    ],
  );

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const ctx = React.useContext(ProjectsContext);
  if (!ctx) throw new Error("useProjects must be used within <ProjectsProvider>");
  return ctx;
}
