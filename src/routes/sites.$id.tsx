import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Users, MapPin, ShieldAlert, Smartphone, BarChart3, Activity } from "lucide-react";
import { useCollection, sitesStore, workersStore, alertsStore } from "@/lib/data-store";

export const Route = createFileRoute("/sites/$id")({
  head: () => ({ meta: [{ title: "Site detail — Iravya" }] }),
  component: SiteDetail,
});

function SiteDetail() {
  const { id } = Route.useParams();
  const sites = useCollection(sitesStore);
  const workers = useCollection(workersStore);
  const alerts = useCollection(alertsStore);
  const site = sites.find((s) => s.id === id);

  if (!site) return <PageShell title="Site not found"><p className="p-6 text-muted-foreground">No site with id {id}</p></PageShell>;

  const siteWorkers = workers.filter((w) => w.siteId === site.id);
  const siteAlerts = alerts.filter((a) => a.siteId === site.id);

  const stats = [
    { label: "Workers assigned", value: site.workersAssigned, icon: Users, tone: "text-sky-600 bg-sky-500/10" },
    { label: "Active now", value: site.activeWorkers, icon: Activity, tone: "text-emerald-600 bg-emerald-500/10" },
    { label: "Attendance %", value: `${site.attendancePct}%`, icon: BarChart3, tone: "text-violet-600 bg-violet-500/10" },
    { label: "Open alerts", value: siteAlerts.filter((a) => a.status === "open").length, icon: ShieldAlert, tone: "text-rose-600 bg-rose-500/10" },
  ];

  return (
    <PageShell title={site.name} subtitle={site.address} actions={<Button asChild size="sm" variant="outline"><Link to="/sites"><ArrowLeft className="mr-1.5 h-4 w-4" />Back</Link></Button>}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-4">
        {stats.map((s) => (
          <Card key={s.label}><CardContent className="p-4 flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.tone}`}><s.icon className="h-5 w-5" /></div>
            <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-semibold">{s.value}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workers">Workers ({siteWorkers.length})</TabsTrigger>
          <TabsTrigger value="geofence">Geofence</TabsTrigger>
          <TabsTrigger value="alerts">Alerts ({siteAlerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card><CardHeader><CardTitle className="text-sm">Site information</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div><p className="text-[11px] text-muted-foreground">Site ID</p><p className="font-mono">{site.id}</p></div>
            <div><p className="text-[11px] text-muted-foreground">Status</p><Badge variant="outline">{site.status}</Badge></div>
            <div><p className="text-[11px] text-muted-foreground">Coordinates</p><p className="font-mono text-xs">{site.lat.toFixed(5)}, {site.lng.toFixed(5)}</p></div>
            <div><p className="text-[11px] text-muted-foreground">Geofence radius</p><p>{site.radius} m</p></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="workers" className="mt-4">
          <Card><CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground"><tr className="[&>th]:px-4 [&>th]:py-2 [&>th]:text-left"><th>Worker</th><th>Department</th><th>Attendance</th><th>Device</th></tr></thead>
              <tbody>
                {siteWorkers.map((w) => (
                  <tr key={w.id} className="border-t [&>td]:px-4 [&>td]:py-2.5">
                    <td><Link to="/workers/$id" params={{ id: w.id }} className="font-medium hover:underline">{w.name}</Link></td>
                    <td>{w.department}</td>
                    <td><Badge variant="outline">{w.attendanceStatus}</Badge></td>
                    <td><Badge variant="outline">{w.deviceStatus}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="geofence" className="mt-4">
          <Card><CardContent className="p-6 space-y-3 text-sm">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Geofence radius: <strong>{site.radius}m</strong></p>
            <p className="text-muted-foreground">Workers entering this circle are auto-marked on-site. Exits raise geofence alerts.</p>
            <Button asChild size="sm" variant="outline"><Link to="/live-tracking" search={{ site: site.id }}>View on map →</Link></Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="alerts" className="mt-4">
          <Card><CardContent className="p-0">
            {siteAlerts.length ? siteAlerts.map((a) => (
              <div key={a.id} className="flex items-center gap-3 border-b p-4 last:border-0">
                <ShieldAlert className="h-4 w-4 text-rose-500" />
                <div className="flex-1"><p className="text-sm">{a.message}</p><p className="text-[11px] text-muted-foreground">{a.timestamp}</p></div>
                <Badge variant="outline">{a.severity}</Badge>
              </div>
            )) : <p className="p-6 text-center text-sm text-muted-foreground">No alerts.</p>}
          </CardContent></Card>
        </TabsContent>
      </Tabs>

      {/* <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {siteWorkers.slice(0, 3).map((w) => (
          <Card key={w.id}><CardContent className="p-4 flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{w.name}</p><p className="text-[11px] text-muted-foreground">Last sync {w.lastSync}</p></div>
          </CardContent></Card>
        ))}
      </div> */}
    </PageShell>
  );
}
