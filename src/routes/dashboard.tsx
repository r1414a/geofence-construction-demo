import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Users, UserCheck, UserX, Clock, Building2, ShieldCheck, AlertTriangle,
  Smartphone, WifiOff, MapPin, TrendingUp, TrendingDown, Activity, ArrowRight,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { kpis, attendanceTrend, sitePerformance, activities, workforceGrowth } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Iravya Attendance" }] }),
  component: Dashboard,
});

const kpiCards = [
  { label: "Total Workers", value: kpis.totalWorkers, icon: Users, tone: "text-indigo-500 bg-indigo-500/10", delta: "+12", up: true },
  { label: "Active Today", value: kpis.activeToday, icon: Activity, tone: "text-sky-500 bg-sky-500/10", delta: `${Math.round(kpis.activeToday / kpis.totalWorkers * 100)}%`, up: true },
  { label: "Present Today", value: kpis.present, icon: UserCheck, tone: "text-emerald-500 bg-emerald-500/10", delta: `${kpis.compliance}%`, up: true },
  { label: "Absent Today", value: kpis.absent, icon: UserX, tone: "text-rose-500 bg-rose-500/10", delta: "−2 vs yest.", up: false },
  { label: "Late Arrivals", value: kpis.late, icon: Clock, tone: "text-amber-500 bg-amber-500/10", delta: "Watchlist", up: false },
  { label: "Active Sites", value: kpis.activeSites, icon: Building2, tone: "text-violet-500 bg-violet-500/10", delta: "+1 new", up: true },
  { label: "Compliance", value: `${kpis.compliance}%`, icon: ShieldCheck, tone: "text-teal-500 bg-teal-500/10", delta: "+1.4%", up: true },
  { label: "Pending Alerts", value: kpis.pendingAlerts, icon: AlertTriangle, tone: "text-orange-500 bg-orange-500/10", delta: "Review", up: false },
  { label: "Offline Devices", value: kpis.offlineDevices, icon: WifiOff, tone: "text-slate-500 bg-slate-500/10", delta: "−3", up: true },
  { label: "Geofence Violations", value: kpis.geofenceViolations, icon: MapPin, tone: "text-fuchsia-500 bg-fuchsia-500/10", delta: "Today", up: false },
];

const toneRing: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-600",
  rose: "bg-rose-500/15 text-rose-600",
  amber: "bg-amber-500/15 text-amber-600",
  sky: "bg-sky-500/15 text-sky-600",
  violet: "bg-violet-500/15 text-violet-600",
};

function Dashboard() {
  const pieData = [
    { name: "Present", value: kpis.present, color: "var(--chart-2)" },
    { name: "Late", value: kpis.late, color: "var(--chart-3)" },
    { name: "Half-day", value: kpis.halfday, color: "var(--chart-5)" },
    { name: "Absent", value: kpis.absent, color: "var(--chart-4)" },
  ];

  return (
    <PageShell title="Dashboard" subtitle="Workforce KPIs, alerts & live activity">
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {kpiCards.map((k) => (
            <Card key={k.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${k.tone}`}><k.icon className="h-4 w-4" /></div>
                  <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${k.up ? "text-emerald-600" : "text-rose-600"}`}>
                    {k.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />} {k.delta}
                  </span>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{k.value}</p>
                <p className="text-[11px] text-muted-foreground">{k.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Attendance + Donut */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div><CardTitle>Attendance trend</CardTitle><CardDescription>Last 7 days</CardDescription></div>
                <Badge variant="outline" className="gap-1"><TrendingUp className="h-3 w-3" /> +4.2%</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceTrend}>
                  <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.4} /><stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="present" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
                  <Line type="monotone" dataKey="late" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="absent" stroke="var(--chart-4)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Today's status</CardTitle><CardDescription>{kpis.compliance}% present</CardDescription></CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" innerRadius={50} outerRadius={75} paddingAngle={3}>
                      {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} /> {d.name}</div>
                    <span className="font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Site performance + Live activity */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Site performance</CardTitle><CardDescription>Attendance vs productivity</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sitePerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="attendance" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="productivity" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Live activity</CardTitle>
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600">
                  <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>
                  Live
                </span>
              </div>
              <CardDescription>Real-time events across sites</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[320px] overflow-auto pr-1">
              {activities.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback className={`text-xs ${toneRing[a.tone]}`}>{a.user.split(" ").map((x) => x[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] leading-tight">{a.message}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{a.timestamp}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Workforce growth */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div><CardTitle>Workforce growth</CardTitle><CardDescription>Monthly headcount</CardDescription></div>
              <Link to="/analytics" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">View analytics <ArrowRight className="h-3 w-3" /></Link>
            </div>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={workforceGrowth}>
                <defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.4} /><stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="workers" stroke="var(--chart-2)" fill="url(#g2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
