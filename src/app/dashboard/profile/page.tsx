"use client";

import * as React from "react";
import { Camera, Mail, User, MapPin, Globe, Save, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { useProjects } from "@/components/providers/projects-provider";
import { initials } from "@/lib/utils";

export default function ProfilePage() {
  const { user } = useAuth();
  const { projects } = useProjects();
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    name: user?.displayName ?? "",
    email: user?.email ?? "",
    bio: "Product designer crafting fictional fintech demos with FinFlow Studio.",
    location: "Remote",
    website: "finflow.studio",
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast.success("Profile updated", {
      description: "Your changes have been saved (demo).",
    });
  }

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your public profile and account details."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center pt-6 text-center">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.photoURL} alt="" />
                <AvatarFallback className="text-2xl">
                  {initials(user?.displayName)}
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-4 flex items-center gap-1.5 text-lg font-semibold">
              {form.name || "Demo User"}
              {user?.emailVerified && (
                <BadgeCheck className="h-4 w-4 text-primary" />
              )}
            </h3>
            <p className="text-sm text-muted-foreground">{form.email}</p>
            <Badge variant="default" className="mt-3 capitalize">
              {user?.plan ?? "pro"} plan
            </Badge>

            <div className="mt-6 grid w-full grid-cols-3 gap-2 border-t border-border pt-6">
              <Stat label="Projects" value={String(projects.length)} />
              <Stat label="Exports" value="148" />
              <Stat label="Favorites" value={String(projects.filter((p) => p.favorite).length)} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Edit profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block">Full name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={form.email} disabled className="pl-9" />
                  </div>
                </div>
              </div>
              <div>
                <Label className="mb-1.5 block">Bio</Label>
                <Textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label className="mb-1.5 block">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Website</Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="gradient" type="submit" disabled={saving}>
                  <Save className="h-4 w-4" />
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
