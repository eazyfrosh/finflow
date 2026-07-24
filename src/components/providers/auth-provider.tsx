"use client";

import * as React from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const DEMO_KEY = "finflow.demo.user";

function mapUser(u: User): AppUser {
  return {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName,
    photoURL: u.photoURL,
    emailVerified: u.emailVerified,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AppUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const demoMode = !isFirebaseConfigured;

  React.useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, (u) => {
        setUser(u ? mapUser(u) : null);
        setLoading(false);
      });
      return () => unsub();
    }
    // Demo mode: restore from localStorage
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  const setDemoUser = React.useCallback((u: AppUser | null) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(DEMO_KEY, JSON.stringify(u));
      else localStorage.removeItem(DEMO_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const signIn = React.useCallback(
    async (email: string, password: string) => {
      if (isFirebaseConfigured && auth) {
        await signInWithEmailAndPassword(auth, email, password);
        return;
      }
      await new Promise((r) => setTimeout(r, 600));
      setDemoUser({
        uid: "demo-" + btoa(email).slice(0, 8),
        email,
        displayName: email.split("@")[0].replace(/[.\-_]/g, " "),
        photoURL: null,
        emailVerified: true,
        plan: "pro",
      });
    },
    [setDemoUser],
  );

  const signUp = React.useCallback(
    async (name: string, email: string, password: string) => {
      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        await sendEmailVerification(cred.user);
        setUser(mapUser({ ...cred.user, displayName: name } as User));
        return;
      }
      await new Promise((r) => setTimeout(r, 700));
      setDemoUser({
        uid: "demo-" + btoa(email).slice(0, 8),
        email,
        displayName: name,
        photoURL: null,
        emailVerified: false,
        plan: "free",
      });
    },
    [setDemoUser],
  );

  const signInWithGoogle = React.useCallback(async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      await signInWithPopup(auth, googleProvider);
      return;
    }
    await new Promise((r) => setTimeout(r, 600));
    setDemoUser({
      uid: "demo-google",
      email: "demo.user@finflow.studio",
      displayName: "Demo User",
      photoURL: null,
      emailVerified: true,
      plan: "pro",
    });
  }, [setDemoUser]);

  const signOut = React.useCallback(async () => {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
      return;
    }
    setDemoUser(null);
  }, [setDemoUser]);

  const resetPassword = React.useCallback(async (email: string) => {
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email);
      return;
    }
    await new Promise((r) => setTimeout(r, 600));
  }, []);

  const resendVerification = React.useCallback(async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
    setUser((prev) => (prev ? { ...prev, emailVerified: true } : prev));
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      loading,
      demoMode,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      resendVerification,
    }),
    [
      user,
      loading,
      demoMode,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      resendVerification,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
