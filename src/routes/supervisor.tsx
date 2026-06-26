import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Users, UserCheck, UserX, Clock, ShieldCheck, AlertTriangle,
  MapPin, Activity, TrendingUp, ArrowRight, CalendarCheck, Smartphone, CheckCircle2, XCircle,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { workers, sites, alerts, attendanceTrend, activities, devices } from "@/lib/mock-data";
import { SUPERVISOR_SITE_ID, useRole } from "@/lib/auth";

export const Route = createFileRoute("/supervisor")({
  head: () => ({ meta: [{ title: "Supervisor Dashboard — Iravya Attendance" }] }),
  component: SupervisorDashboard,
});

const toneRing: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-600",
  rose: "bg-rose-500/15 text-rose-600",
  amber: "bg-amber-500/15 text-amber-600",
  sky: "bg-sky-500/15 text-sky-600",
  violet: "bg-violet-500/15 text-violet-600",
};

function SupervisorDashboard() {
  const role = useRole();
  if (!role) return <Navigate to="/" />;

  const site = sites.find((s) => s.id === SUPERVISOR_SITE_ID)!;
  const siteWorkers = workers.filter((w) => w.siteId === site.id);
  const present = siteWorkers.filter((w) => w.attendanceStatus === "present").length;
  const absent = siteWorkers.filter((w) => w.attendanceStatus === "absent").length;
  const late = siteWorkers.filter((w) => w.attendanceStatus === "late").length;
  const halfday = siteWorkers.filter((w) => w.attendanceStatus === "halfday").length;
  const compliance = Math.round((present / Math.max(siteWorkers.length, 1)) * 100);
  const siteAlerts = alerts.filter((a) => a.siteId === site.id);
  const openAlerts = siteAlerts.filter((a) => a.status === "open").length;
  const siteDevices = devices.filter((d) => siteWorkers.some((w) => w.id === d.workerId));
  const offlineDevices = siteDevices.filter((d) => d.status === "offline").length;
  const rebindRequests = siteDevices.filter((d) => d.rebindRequests > 0).length;

  const kpiCards = [
    { label: "Site Workers", value: siteWorkers.length, icon: Users, tone: "text-indigo-500 bg-indigo-500/10", delta: site.name.split(" ").slice(0, 2).join(" ") },
    { label: "Present", value: present, icon: UserCheck, tone: "text-emerald-500 bg-emerald-500/10", delta: `${compliance}%` },
    { label: "Absent", value: absent, icon: UserX, tone: "text-rose-500 bg-rose-500/10", delta: "Today" },
    { label: "Late", value: late, icon: Clock, tone: "text-amber-500 bg-amber-500/10", delta: "Watchlist" },
    { label: "Compliance", value: `${compliance}%`, icon: ShieldCheck, tone: "text-teal-500 bg-teal-500/10", delta: "+1.2%" },
    { label: "Open Alerts", value: openAlerts, icon: AlertTriangle, tone: "text-orange-500 bg-orange-500/10", delta: "Review" },
    { label: "Offline Devices", value: offlineDevices, icon: Smartphone, tone: "text-slate-500 bg-slate-500/10", delta: "Sync" },
    { label: "Rebind Requests", value: rebindRequests, icon: CheckCircle2, tone: "text-violet-500 bg-violet-500/10", delta: "Pending" },
  ];

  const pieData = [
    { name: "Present", value: present, color: "var(--chart-2)" },
    { name: "Late", value: late, color: "var(--chart-3)" },
    { name: "Half-day", value: halfday, color: "var(--chart-5)" },
    { name: "Absent", value: absent, color: "var(--chart-4)" },
  ];

  const deptCounts = Array.from(
    siteWorkers.reduce((m, w) => {
      const c = m.get(w.department) ?? { dept: w.department, present: 0, absent: 0 };
      if (w.attendanceStatus === "absent") c.absent += 1; else c.present += 1;
      m.set(w.department, c);
      return m;
    }, new Map<string, { dept: string; present: number; absent: number }>()).values()
  );

  return (
    <PageShell
      title="Supervisor Dashboard"
      subtitle={`${site.name} · ${site.address}`}
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1"><MapPin className="h-3 w-3" /> Geofence {site.radius}m</Badge>
          <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20">Site Active</Badge>
        </div>
      }
    >
      <div className="space-y-6">
        {/* KPI cards */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {kpiCards.map((k) => (
            <Card key={k.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${k.tone}`}><k.icon className="h-4 w-4" /></div>
                  <span className="text-[11px] font-medium text-muted-foreground">{k.delta}</span>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{k.value}</p>
                <p className="text-[11px] text-muted-foreground">{k.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div><CardTitle>Attendance trend</CardTitle><CardDescription>Last 7 days · {site.name}</CardDescription></div>
                <Badge variant="outline" className="gap-1"><TrendingUp className="h-3 w-3" /> +3.1%</Badge>
              </div>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceTrend}>
                  <defs><linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.4} /><stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="present" stroke="var(--chart-1)" fill="url(#sg1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Today's status</CardTitle><CardDescription>{compliance}% present</CardDescription></CardHeader>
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

        {/* Department breakdown + Recent alerts */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Department breakdown</CardTitle><CardDescription>Present vs absent at this site</CardDescription></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="dept" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="present" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="absent" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent alerts</CardTitle>
                <Link to="/alerts" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">View all <ArrowRight className="h-3 w-3" /></Link>
              </div>
              <CardDescription>From {site.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[260px] overflow-auto pr-1">
              {siteAlerts.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${a.severity === "critical" || a.severity === "high" ? "bg-rose-500/15 text-rose-600" : a.severity === "medium" ? "bg-amber-500/15 text-amber-600" : "bg-sky-500/15 text-sky-600"}`}>
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] leading-tight">{a.message}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground capitalize">{a.severity} · {a.timestamp} · {a.status}</p>
                  </div>
                </div>
              ))}
              {siteAlerts.length === 0 && <p className="text-sm text-muted-foreground">No alerts for this site.</p>}
            </CardContent>
          </Card>
        </div>

        {/* Pending approvals + Live activity */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div><CardTitle>Pending approvals</CardTitle><CardDescription>Device rebind & attendance edits</CardDescription></div>
                <Link to="/approvals"><Button size="sm" variant="outline">Open queue</Button></Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y">
                {siteDevices.filter((d) => d.rebindRequests > 0).slice(0, 5).map((d) => {
                  const w = workers.find((x) => x.id === d.workerId)!;
                  return (
                    <div key={d.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-8 w-8"><AvatarFallback className="bg-violet-500/15 text-violet-600 text-xs">{w.avatar}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{w.name} · {d.model}</p>
                          <p className="text-[11px] text-muted-foreground">Requested device change · {d.deviceId}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" className="gap-1"><XCircle className="h-3.5 w-3.5" /> Reject</Button>
                        <Button size="sm" className="gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Approve</Button>
                      </div>
                    </div>
                  );
                })}
                {siteDevices.filter((d) => d.rebindRequests > 0).length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">No pending approvals right now.</p>
                )}
              </div>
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
              <CardDescription>Events at your site</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[280px] overflow-auto pr-1">
              {activities.slice(0, 8).map((a) => (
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

        {/* Quick actions */}
        <Card>
          <CardHeader><CardTitle>Quick actions</CardTitle><CardDescription>Common supervisor tasks</CardDescription></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Link to="/live-tracking"><Button variant="outline" className="w-full justify-start gap-2"><Activity className="h-4 w-4" /> Live tracking</Button></Link>
              <Link to="/attendance"><Button variant="outline" className="w-full justify-start gap-2"><CalendarCheck className="h-4 w-4" /> Attendance</Button></Link>
              <Link to="/workers"><Button variant="outline" className="w-full justify-start gap-2"><Users className="h-4 w-4" /> Workers</Button></Link>
              <Link to="/alerts"><Button variant="outline" className="w-full justify-start gap-2"><AlertTriangle className="h-4 w-4" /> Alerts</Button></Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
