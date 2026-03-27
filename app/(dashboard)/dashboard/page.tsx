"use client";

import * as React from "react";
import {
  CpuIcon,
  ShieldAlertIcon,
  BuildingIcon,
  UsersIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { dashboardApi } from "@/lib/api-client";
import type { DashboardStats } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const PIE_COLORS = ["hsl(142, 76%, 36%)", "hsl(0, 84%, 60%)"];

const deviceTypeLabels: Record<string, string> = {
  sensor: "Sensor",
  gateway: "Gateway",
  controller: "Controller",
  camera: "Camera",
  actuator: "Actuator",
  meter: "Meter",
};

export default function DashboardPage() {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    dashboardApi
      .stats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your device management system
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[130px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-[350px] rounded-xl" />
          <Skeleton className="h-[350px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const pieData = [
    { name: "Authorized", value: stats.totalDevices - stats.unauthorizedDevices },
    { name: "Unauthorized", value: stats.unauthorizedDevices },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your device management system
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Devices"
          value={stats.totalDevices}
          icon={CpuIcon}
          description="Across all companies"
        />
        <StatCard
          title="Unauthorized"
          value={stats.unauthorizedDevices}
          icon={ShieldAlertIcon}
          className="border-destructive/20"
          description="Require authorization"
        />
        <StatCard
          title="Companies"
          value={stats.totalCompanies}
          icon={BuildingIcon}
          description="Active organizations"
        />
        <StatCard
          title="Users"
          value={stats.totalUsers}
          icon={UsersIcon}
          description="Total user accounts"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Devices per Company
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.devicesPerCompany}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="company"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Bar
                  dataKey="authorized"
                  stackId="a"
                  fill="hsl(142, 76%, 36%)"
                  radius={[0, 0, 0, 0]}
                  name="Authorized"
                />
                <Bar
                  dataKey="unauthorized"
                  stackId="a"
                  fill="hsl(0, 84%, 60%)"
                  radius={[4, 4, 0, 0]}
                  name="Unauthorized"
                />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Authorization Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={(props: any) =>
                    `${props.name ?? ""} ${((props.percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    backgroundColor: "hsl(var(--card))",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent devices table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Recently Added Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Serial Number</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.recentDevices.map((device) => (
                <TableRow key={device.id}>
                  <TableCell className="font-medium">{device.name}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {device.serialNumber}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {deviceTypeLabels[device.type] || device.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{device.company?.name || "—"}</TableCell>
                  <TableCell>
                    {device.isAuthorized ? (
                      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15">
                        <ShieldCheckIcon className="mr-1 h-3 w-3" />
                        Authorized
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="opacity-80">
                        <ShieldAlertIcon className="mr-1 h-3 w-3" />
                        Unauthorized
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
