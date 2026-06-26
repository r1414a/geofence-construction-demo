import { createFileRoute, Link, useNavigate, Navigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Building2, MapPin, Activity, AlertTriangle,
  Smartphone, FileBarChart, BarChart3, Bell, ScrollText, Settings, LogOut, CalendarCheck,
  ShieldCheck, ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRole, setRole, roleLabel, type Role } from "@/lib/auth";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [{ title: "Home — Iravya Attendance" }] }),
  component: Home,
});

type CardItem = { title: string; desc: string; url: string; icon: typeof Users; tone: string; roles: Role[] };
const cards: CardItem[] = [
  // { title: "Dashboard", desc: "KPIs & live activity", url: "/dashboard", icon: LayoutDashboard, tone: "indigo", roles: ["super_admin", "org_admin"] },
  // { title: "Supervisor Dashboard", desc: "Your site at a glance", url: "/supervisor", icon: ShieldCheck, tone: "indigo", roles: ["supervisor"] },
  { title: "Students", desc: "Workforce directory", url: "/workers", icon: Users, tone: "sky", roles: ["super_admin", "org_admin", "supervisor"] },
  { title: "Organizations", desc: "Tenant management", url: "/organizations", icon: Building2, tone: "violet", roles: ["super_admin"] },
  { title: "Sites", desc: "Geofences & locations", url: "/sites", icon: MapPin, tone: "amber", roles: ["super_admin", "org_admin"] },
  { title: "My Site", desc: "Assigned site details", url: "/sites", icon: MapPin, tone: "amber", roles: ["supervisor"] },
  { title: "Live Tracking", desc: "Real-time map", url: "/live-tracking", icon: Activity, tone: "emerald", roles: ["super_admin", "org_admin", "supervisor"] },
  { title: "Attendance", desc: "Daily, weekly, monthly", url: "/attendance", icon: CalendarCheck, tone: "teal", roles: ["super_admin", "org_admin", "supervisor"] },
  { title: "Approvals", desc: "Devices, edits & leave", url: "/approvals", icon: ClipboardCheck, tone: "fuchsia", roles: ["supervisor"] },
  { title: "Alerts & Violations", desc: "Security & compliance", url: "/alerts", icon: AlertTriangle, tone: "rose", roles: ["super_admin", "org_admin", "supervisor"] },
  // { title: "Devices", desc: "Mobile binding", url: "/devices", icon: Smartphone, tone: "cyan", roles: ["super_admin", "org_admin", "supervisor"] },
  { title: "Reports", desc: "Export PDF/Excel/CSV", url: "/reports", icon: FileBarChart, tone: "orange", roles: ["super_admin", "org_admin", "supervisor"] },
  // { title: "Analytics", desc: "Trends & insights", url: "/analytics", icon: BarChart3, tone: "blue", roles: ["super_admin", "org_admin"] },
  // { title: "Notifications", desc: "Alerts inbox", url: "/notifications", icon: Bell, tone: "fuchsia", roles: ["super_admin", "org_admin", "supervisor"] },
  // { title: "Audit Logs", desc: "Activity history", url: "/audit-logs", icon: ScrollText, tone: "slate", roles: ["super_admin", "org_admin"] },
  // { title: "Settings", desc: "Org & attendance rules", url: "/settings", icon: Settings, tone: "stone", roles: ["super_admin", "org_admin"] },
];

const toneClasses: Record<string, string> = {
  indigo: "bg-indigo-500 shadow-lg shadow-amber-700/40 text-white",
  sky: "bg-sky-500 shadow-lg shadow-amber-700/40 text-white",
  violet: "bg-violet-600 shadow-lg shadow-violet-600/40 text-white",
  // violet: "bg-violet-500/15 text-violet-600",
  amber: "bg-amber-700 shadow-lg shadow-amber-700/40 text-white",
  // amber: "bg-amber-500/15 text-amber-600",
  emerald: "bg-emerald-500 shadow-lg shadow-amber-700/40 text-white",
  rose: "bg-rose-500 shadow-lg shadow-amber-700/40 text-white",
  teal: "bg-teal-500 shadow-lg shadow-amber-700/40 text-white",
  fuchsia: "bg-fuchsia-500 shadow-lg shadow-amber-700/40 text-white",
  slate: "bg-slate-500 shadow-lg shadow-amber-700/40 text-white",
  orange: "bg-orange-500 shadow-lg shadow-amber-700/40 text-white",
  blue: "bg-blue-500 shadow-lg shadow-amber-700/40 text-white",
  cyan: "bg-cyan-700 shadow-lg shadow-cyan-700/40 text-white",
  // cyan: "bg-cyan-500/15 text-cyan-600",
  stone: "bg-stone-500 shadow-lg shadow-amber-700/40 text-white",
};

function Home() {
  const role = useRole();
  console.log(role);
  
  const navigate = useNavigate();
  if (!role) return <Navigate to="/" />;

  const visible = cards.filter((c) => c.roles.includes(role));

  return (
    <div className="home-bg relative min-h-screen overflow-hidden text-white">
      <header className="relative flex items-center justify-between px-6 py-5 md:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-white text-lg font-bold shadow-lg">I</div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Iravya · Workforce Attendance</p>
            <p className="text-[10px] uppercase tracking-widest text-white/70">{roleLabel[role]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-white/15 text-white hover:bg-white/20">{roleLabel[role]}</Badge>
          <Button variant="ghost" size="sm" onClick={() => { setRole(null); navigate({ to: "/" }); }} className="text-white hover:bg-white/15 hover:text-white">
            <LogOut className="mr-1.5 h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>

      <div className="relative px-6 pb-6 text-center md:px-10">
        <p className="text-lg text-white/70">GPS · Geofence · Automated Workforce Attendance</p>
        {/* <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Welcome back — pick where to begin</h1> */}
      </div>

      <div className="relative mx-auto max-w-4xl px-6 pb-16 md:px-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {visible.map((c) => (
            <Link key={c.url} to={c.url} className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl bg-card p-6 text-card-foreground shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:shadow-xl">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${toneClasses[c.tone]} transition group-hover:scale-105`}>
                <c.icon className="h-7 w-7" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
