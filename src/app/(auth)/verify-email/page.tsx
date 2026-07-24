"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck, RefreshCw, LogOut } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";

export default function VerifyEmailPage() {
  const { user, resendVerification, signOut } = useAuth();
  const router = useRouter();
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    if (user?.emailVerified) {
      router.push("/dashboard");
    }
  }, [user, router]);

  async function resend() {
    setSending(true);
    try {
      await resendVerification();
      toast.success("Verification email sent", {
        description: "In demo mode your email is now marked as verified.",
      });
    } catch (err) {
      toast.error("Could not resend", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthShell
      title="Verify your email"
      subtitle="We've sent a verification link to your inbox."
    >
      <div className="space-y-6">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MailCheck className="h-8 w-8" />
          </div>
          <div>
            <p className="font-medium">Almost there!</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Click the link we sent to{" "}
              <span className="font-medium text-foreground">
                {user?.email ?? "your email"}
              </span>{" "}
              to activate your account.
            </p>
          </div>
        </div>

        <Button
          variant="gradient"
          className="w-full"
          size="lg"
          onClick={resend}
          disabled={sending}
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Resend verification email
        </Button>

        <div className="flex items-center justify-between text-sm">
          <Link href="/dashboard" className="text-primary hover:underline">
            Skip for now →
          </Link>
          <button
            onClick={async () => {
              await signOut();
              router.push("/login");
            }}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </div>
    </AuthShell>
  );
}
