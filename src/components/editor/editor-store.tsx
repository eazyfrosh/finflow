"use client";

import * as React from "react";
import type { EditorDoc, EditorElement } from "@/lib/editor/types";
import { newId } from "@/lib/editor/types";

interface State {
  doc: EditorDoc;
  past: EditorDoc[];
  future: EditorDoc[];
  selectedIds: string[];
}

type Action =
  | { type: "commit"; doc: EditorDoc }
  | { type: "preview"; doc: EditorDoc }
  | { type: "pushHistory"; snapshot: EditorDoc }
  | { type: "replace"; doc: EditorDoc }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "select"; ids: string[] };

const LIMIT = 60;

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "commit":
      return {
        ...state,
        past: [...state.past, state.doc].slice(-LIMIT),
        doc: action.doc,
        future: [],
      };
    case "preview":
      return { ...state, doc: action.doc };
    case "pushHistory":
      return {
        ...state,
        past: [...state.past, action.snapshot].slice(-LIMIT),
        future: [],
      };
    case "replace":
      return { doc: action.doc, past: [], future: [], selectedIds: [] };
    case "undo": {
      if (!state.past.length) return state;
      const previous = state.past[state.past.length - 1];
      return {
        ...state,
        doc: previous,
        past: state.past.slice(0, -1),
        future: [state.doc, ...state.future].slice(0, LIMIT),
        selectedIds: [],
      };
    }
    case "redo": {
      if (!state.future.length) return state;
      const next = state.future[0];
      return {
        ...state,
        doc: next,
        past: [...state.past, state.doc].slice(-LIMIT),
        future: state.future.slice(1),
      };
    }
    case "select":
      return { ...state, selectedIds: action.ids };
    default:
      return state;
  }
}

function clone<T>(v: T): T {
  if (typeof structuredClone === "function") return structuredClone(v);
  return JSON.parse(JSON.stringify(v));
}

interface EditorContextValue {
  doc: EditorDoc;
  selectedIds: string[];
  selected: EditorElement[];
  canUndo: boolean;
  canRedo: boolean;
  select: (id: string | null, additive?: boolean) => void;
  setSelection: (ids: string[]) => void;
  mutate: (fn: (doc: EditorDoc) => void, commit?: boolean) => void;
  beginTransient: () => EditorDoc;
  endTransient: (snapshot: EditorDoc) => void;
  updateElements: (
    ids: string[],
    patch: Partial<EditorElement> | ((el: EditorElement) => Partial<EditorElement>),
    commit?: boolean,
  ) => void;
  addElement: (el: EditorElement) => void;
  removeSelected: () => void;
  duplicateSelected: () => void;
  reorder: (id: string, direction: "front" | "back" | "forward" | "backward") => void;
  moveLayer: (from: number, to: number) => void;
  setBackground: (patch: Partial<EditorDoc["background"]>) => void;
  replaceDoc: (doc: EditorDoc) => void;
  undo: () => void;
  redo: () => void;
}

const EditorContext = React.createContext<EditorContextValue | null>(null);

export function EditorProvider({
  initialDoc,
  children,
}: {
  initialDoc: EditorDoc;
  children: React.ReactNode;
}) {
  const [state, dispatch] = React.useReducer(reducer, {
    doc: initialDoc,
    past: [],
    future: [],
    selectedIds: [],
  });

  const docRef = React.useRef(state.doc);
  docRef.current = state.doc;

  // Keep a ref of the latest state for callbacks that read selection.
  const stateRef = React.useRef(state);
  stateRef.current = state;

  const select = React.useCallback((id: string | null, additive = false) => {
    if (id === null) {
      dispatch({ type: "select", ids: [] });
      return;
    }
    if (additive) {
      dispatch({ type: "select", ids: toggle(stateRef.current.selectedIds, id) });
    } else {
      dispatch({ type: "select", ids: [id] });
    }
  }, []);

  const setSelection = React.useCallback((ids: string[]) => {
    dispatch({ type: "select", ids });
  }, []);

  const mutate = React.useCallback(
    (fn: (doc: EditorDoc) => void, commit = true) => {
      const next = clone(docRef.current);
      fn(next);
      dispatch({ type: commit ? "commit" : "preview", doc: next });
    },
    [],
  );

  const beginTransient = React.useCallback(() => clone(docRef.current), []);
  const endTransient = React.useCallback((snapshot: EditorDoc) => {
    dispatch({ type: "pushHistory", snapshot });
  }, []);

  const updateElements = React.useCallback(
    (
      ids: string[],
      patch:
        | Partial<EditorElement>
        | ((el: EditorElement) => Partial<EditorElement>),
      commit = true,
    ) => {
      const next = clone(docRef.current);
      next.elements = next.elements.map((el) => {
        if (!ids.includes(el.id)) return el;
        const p = typeof patch === "function" ? patch(el) : patch;
        return { ...el, ...p } as EditorElement;
      });
      dispatch({ type: commit ? "commit" : "preview", doc: next });
    },
    [],
  );

  const addElement = React.useCallback((el: EditorElement) => {
    const next = clone(docRef.current);
    next.elements.push(el);
    dispatch({ type: "commit", doc: next });
    dispatch({ type: "select", ids: [el.id] });
  }, []);

  const removeSelected = React.useCallback(() => {
    const ids = stateRef.current.selectedIds;
    if (!ids.length) return;
    const next = clone(docRef.current);
    next.elements = next.elements.filter((el) => !ids.includes(el.id));
    dispatch({ type: "commit", doc: next });
    dispatch({ type: "select", ids: [] });
  }, []);

  const duplicateSelected = React.useCallback(() => {
    const ids = stateRef.current.selectedIds;
    if (!ids.length) return;
    const next = clone(docRef.current);
    const copies: EditorElement[] = [];
    for (const el of next.elements) {
      if (ids.includes(el.id)) {
        copies.push({
          ...clone(el),
          id: newId(),
          x: el.x + 24,
          y: el.y + 24,
          name: `${el.name} copy`,
        });
      }
    }
    next.elements.push(...copies);
    dispatch({ type: "commit", doc: next });
    dispatch({ type: "select", ids: copies.map((c) => c.id) });
  }, []);

  const reorder = React.useCallback(
    (id: string, direction: "front" | "back" | "forward" | "backward") => {
      const next = clone(docRef.current);
      const idx = next.elements.findIndex((e) => e.id === id);
      if (idx === -1) return;
      const [el] = next.elements.splice(idx, 1);
      if (direction === "front") next.elements.push(el);
      else if (direction === "back") next.elements.unshift(el);
      else if (direction === "forward")
        next.elements.splice(Math.min(next.elements.length, idx + 1), 0, el);
      else next.elements.splice(Math.max(0, idx - 1), 0, el);
      dispatch({ type: "commit", doc: next });
    },
    [],
  );

  const moveLayer = React.useCallback((from: number, to: number) => {
    const next = clone(docRef.current);
    if (from < 0 || from >= next.elements.length) return;
    const [el] = next.elements.splice(from, 1);
    next.elements.splice(Math.max(0, Math.min(next.elements.length, to)), 0, el);
    dispatch({ type: "commit", doc: next });
  }, []);

  const setBackground = React.useCallback(
    (patch: Partial<EditorDoc["background"]>) => {
      const next = clone(docRef.current);
      next.background = { ...next.background, ...patch };
      dispatch({ type: "commit", doc: next });
    },
    [],
  );

  const replaceDoc = React.useCallback((doc: EditorDoc) => {
    dispatch({ type: "replace", doc });
  }, []);

  const undo = React.useCallback(() => dispatch({ type: "undo" }), []);
  const redo = React.useCallback(() => dispatch({ type: "redo" }), []);

  const selected = React.useMemo(
    () => state.doc.elements.filter((e) => state.selectedIds.includes(e.id)),
    [state.doc.elements, state.selectedIds],
  );

  const value: EditorContextValue = {
    doc: state.doc,
    selectedIds: state.selectedIds,
    selected,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    select,
    setSelection,
    mutate,
    beginTransient,
    endTransient,
    updateElements,
    addElement,
    removeSelected,
    duplicateSelected,
    reorder,
    moveLayer,
    setBackground,
    replaceDoc,
    undo,
    redo,
  };

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

function toggle(arr: string[], id: string): string[] {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}

export function useEditor() {
  const ctx = React.useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used within <EditorProvider>");
  return ctx;
}
