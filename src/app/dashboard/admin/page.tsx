"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  FileText,
  HardDrive,
  TrendingUp,
  Search,
  MoreVertical,
  Shield,
  Ban,
  CheckCircle2,
  Trash2,
  LayoutTemplate,
  Plus,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { BarChart, DonutChart } from "@/components/dashboard/charts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/providers/auth-provider";
import { isAdminEmail, DOCUMENT_TYPES } from "@/lib/constants";
import {
  ADMIN_USERS,
  ADMIN_STATS,
  ANALYTICS_SERIES,
  DOC_TYPE_DISTRIBUTION,
  type AdminUserRow,
} from "@/lib/mock-data";
import {
  initials,
  formatDate,
  bytesToSize,
  formatCurrency,
  cn,
} from "@/lib/utils";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = React.useState<AdminUserRow[]>(ADMIN_USERS);
  const [query, setQuery] = React.useState("");

  const authorized = isAdminEmail(user?.email);

  React.useEffect(() => {
    if (!loading && user && !authorized) {
      router.replace("/dashboard");
    }
  }, [loading, user, authorized, router]);

  if (!authorized) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Shield className="h-10 w-10 text-muted-foreground" />
        <p className="mt-4 text-sm text-muted-foreground">
          Checking administrator access…
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase()),
  );

  function setStatus(id: string, status: AdminUserRow["status"]) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status } : u)),
    );
    toast.success(`User ${status}`);
  }

  function removeUser(id: string) {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    toast.success("User removed");
  }

  const statusVariant = {
    active: "success",
    invited: "warning",
    suspended: "destructive",
  } as const;

  return (
    <div>
      <PageHeader
        title="Admin Panel"
        description="Manage users, monitor platform health, and curate templates."
      >
        <Badge variant="default">
          <Shield className="h-3 w-3" /> Administrator
        </Badge>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Users"
          value={ADMIN_STATS.totalUsers.toLocaleString()}
          change={ADMIN_STATS.monthlyGrowth}
          icon={Users}
          gradient="from-violet-500 to-indigo-500"
        />
        <StatCard
          label="Active Today"
          value={ADMIN_STATS.activeToday.toLocaleString()}
          change={6}
          icon={TrendingUp}
          gradient="from-emerald-500 to-teal-500"
        />
        <StatCard
          label="Documents"
          value={`${(ADMIN_STATS.documentsGenerated / 1000).toFixed(1)}k`}
          change={11}
          icon={FileText}
          gradient="from-amber-500 to-orange-500"
        />
        <StatCard
          label="Storage Used"
          value={`${ADMIN_STATS.storageUsedGb} GB`}
          change={4}
          icon={HardDrive}
          gradient="from-sky-500 to-cyan-500"
        />
      </div>

      <Tabs defaultValue="users" className="mt-8">
        <TabsList className="grid w-full grid-cols-2 sm:w-auto sm:grid-cols-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        {/* USERS */}
        <TabsContent value="users">
          <Card>
            <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>User management</CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search users…"
                  className="pl-9"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                      <th className="pb-3 font-medium">User</th>
                      <th className="pb-3 font-medium">Plan</th>
                      <th className="pb-3 font-medium">Projects</th>
                      <th className="pb-3 font-medium">Storage</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Joined</th>
                      <th className="pb-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-accent/5">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback>{initials(u.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{u.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <Badge variant="secondary" className="capitalize">
                            {u.plan}
                          </Badge>
                        </td>
                        <td className="py-3">{u.projects}</td>
                        <td className="py-3">
                          {bytesToSize(u.storageMb * 1024 * 1024)}
                        </td>
                        <td className="py-3">
                          <Badge variant={statusVariant[u.status]} className="capitalize">
                            {u.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {formatDate(u.joined)}
                        </td>
                        <td className="py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem
                                onClick={() => setStatus(u.id, "active")}
                              >
                                <CheckCircle2 className="h-4 w-4" /> Activate
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setStatus(u.id, "suspended")}
                              >
                                <Ban className="h-4 w-4" /> Suspend
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                destructive
                                onClick={() => removeUser(u.id)}
                              >
                                <Trash2 className="h-4 w-4" /> Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No users match your search.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ANALYTICS */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Platform activity</CardTitle>
              </CardHeader>
              <CardContent>
                <BarChart data={ANALYTICS_SERIES} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Document mix</CardTitle>
              </CardHeader>
              <CardContent>
                <DonutChart data={DOC_TYPE_DISTRIBUTION} size={150} />
              </CardContent>
            </Card>
          </div>
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Revenue (demo)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "MRR", value: 48200, change: "+12%" },
                  { label: "New this month", value: 6400, change: "+8%" },
                  { label: "Churned", value: 1200, change: "-2%" },
                ].map((r) => (
                  <div key={r.label} className="rounded-xl border border-border p-4">
                    <p className="text-sm text-muted-foreground">{r.label}</p>
                    <p className="mt-1 font-display text-2xl font-bold">
                      {formatCurrency(r.value, "USD")}
                    </p>
                    <p className="mt-1 text-xs text-emerald-500">{r.change}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* STORAGE */}
        <TabsContent value="storage">
          <Card>
            <CardHeader>
              <CardTitle>Storage monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <span className="font-display text-3xl font-bold">
                    {ADMIN_STATS.storageUsedGb} GB
                  </span>
                  <span className="text-muted-foreground">
                    {" "}
                    / {ADMIN_STATS.storageQuotaGb} GB
                  </span>
                </div>
                <Badge variant="default">
                  {(
                    (ADMIN_STATS.storageUsedGb / ADMIN_STATS.storageQuotaGb) *
                    100
                  ).toFixed(0)}
                  % used
                </Badge>
              </div>
              <Progress
                value={
                  (ADMIN_STATS.storageUsedGb / ADMIN_STATS.storageQuotaGb) * 100
                }
                className="h-3"
              />
              <div className="mt-8 space-y-4">
                {users.slice(0, 5).map((u) => (
                  <div key={u.id} className="flex items-center gap-4">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{initials(u.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium">{u.name}</span>
                        <span className="text-muted-foreground">
                          {bytesToSize(u.storageMb * 1024 * 1024)}
                        </span>
                      </div>
                      <Progress value={(u.storageMb / 1000) * 100} className="h-1.5" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TEMPLATES */}
        <TabsContent value="templates">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-primary" /> Template management
              </CardTitle>
              <Button variant="gradient" size="sm">
                <Plus className="h-4 w-4" /> New template
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {DOCUMENT_TYPES.map((d, i) => (
                <div
                  key={d.type}
                  className="flex items-center gap-4 rounded-xl border border-border p-3"
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white",
                      d.gradient,
                    )}
                  >
                    <d.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{d.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {(1200 - i * 140).toLocaleString()} uses ·{" "}
                      {3 + (i % 3)} variants
                    </p>
                  </div>
                  <Badge variant={i % 4 === 3 ? "warning" : "success"}>
                    {i % 4 === 3 ? "Draft" : "Published"}
                  </Badge>
                  <Button variant="ghost" size="icon">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
