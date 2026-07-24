"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Palette,
  Bell,
  Shield,
  CreditCard,
  Trash2,
  Monitor,
  Moon,
  Sun,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { signOut } = useAuth();
  const [mounted, setMounted] = React.useState(false);
  const [prefs, setPrefs] = React.useState({
    emailNotif: true,
    productUpdates: true,
    exportComplete: true,
    marketing: false,
    twoFactor: false,
    publicProfile: true,
  });
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const toggle = (key: keyof typeof prefs) => (v: boolean) =>
    setPrefs((p) => ({ ...p, [key]: v }));

  const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your preferences, appearance, and account."
      />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" /> Appearance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm font-medium">Theme</p>
            <div className="grid grid-cols-3 gap-3">
              {themes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTheme(t.value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border p-4 transition-all",
                    mounted && theme === t.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <t.icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{t.label}</span>
                  {mounted && theme === t.value && (
                    <Check className="h-4 w-4" />
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" /> Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Row
              title="Email notifications"
              description="Receive important updates by email"
            >
              <Switch checked={prefs.emailNotif} onCheckedChange={toggle("emailNotif")} />
            </Row>
            <Row
              title="Product updates"
              description="New features and improvements"
            >
              <Switch
                checked={prefs.productUpdates}
                onCheckedChange={toggle("productUpdates")}
              />
            </Row>
            <Row
              title="Export completed"
              description="Notify me when an export finishes"
            >
              <Switch
                checked={prefs.exportComplete}
                onCheckedChange={toggle("exportComplete")}
              />
            </Row>
            <Row
              title="Marketing emails"
              description="Tips, offers, and newsletters"
            >
              <Switch checked={prefs.marketing} onCheckedChange={toggle("marketing")} />
            </Row>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" /> Security &amp; Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Row
              title="Two-factor authentication"
              description="Add an extra layer of security"
            >
              <Switch checked={prefs.twoFactor} onCheckedChange={toggle("twoFactor")} />
            </Row>
            <Row
              title="Public profile"
              description="Allow others to view your profile"
            >
              <Switch
                checked={prefs.publicProfile}
                onCheckedChange={toggle("publicProfile")}
              />
            </Row>
            <Row title="Password" description="Last changed 3 months ago">
              <Button variant="outline" size="sm">
                Change password
              </Button>
            </Row>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" /> Billing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-accent/5 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Pro Plan</span>
                  <Badge variant="default">Active</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  $9/mo · renews in 24 days (demo)
                </p>
              </div>
              <Button variant="outline" size="sm">
                Manage
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" /> Danger zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Row
              title="Delete account"
              description="Permanently delete your account and all data"
            >
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                Delete account
              </Button>
            </Row>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete account?</DialogTitle>
            <DialogDescription>
              This is a demo — no real account will be deleted. In a live app
              this would permanently remove all your data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setDeleteOpen(false);
                toast.success("Account deletion simulated");
                void signOut();
              }}
            >
              I understand, delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
