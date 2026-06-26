import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Phone, Mail, MapPin, Smartphone, ShieldAlert, FileText } from "lucide-react";
import { useCollection, workersStore, sitesStore, organizationsStore, devicesStore, alertsStore } from "@/lib/data-store";
import { attendance } from "@/lib/mock-data";

export const Route = createFileRoute("/workers/$id")({
  head: () => ({ meta: [{ title: "Worker profile — Iravya" }] }),
  component: WorkerProfile,
});

function WorkerProfile() {
  const { id } = Route.useParams();
  const workers = useCollection(workersStore);
  const sites = useCollection(sitesStore);
  const orgs = useCollection(organizationsStore);
  const devices = useCollection(devicesStore);
  const alerts = useCollection(alertsStore);

  const w = workers.find((x) => x.id === id);
  if (!w) return (
    <PageShell title="Worker not found"><Card><CardContent className="p-10 text-center"><p className="text-muted-foreground">No worker with id {id}</p><Button asChild className="mt-4" variant="outline"><Link to="/workers"><ArrowLeft className="mr-1.5 h-4 w-4" />Back to workers</Link></Button></CardContent></Card></PageShell>
  );

  const site = sites.find((s) => s.id === w.siteId);
  const org = orgs.find((o) => o.id === w.orgId);
  const device = devices.find((d) => d.workerId === w.id);
  const myAttendance = attendance.filter((a) => a.workerId === w.id);
  const myAlerts = alerts.filter((a) => a.workerId === w.id);

  return (
    <PageShell title={w.name} subtitle={`${w.designation} · ${w.department}`} actions={<Button asChild size="sm" variant="outline"><Link to="/workers"><ArrowLeft className="mr-1.5 h-4 w-4" />Back</Link></Button>}>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="p-6 text-center">
            <Avatar className="mx-auto h-20 w-20"><AvatarFallback className="bg-primary/10 text-primary text-2xl">{w.avatar}</AvatarFallback></Avatar>
            <h2 className="mt-3 text-lg font-semibold">{w.name}</h2>
            <p className="text-xs text-muted-foreground font-mono">{w.id}</p>
            <div className="mt-3 flex justify-center gap-2">
              <Badge variant="outline">{w.status}</Badge>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700">{w.attendanceStatus}</Badge>
            </div>
            <div className="mt-5 space-y-2 text-left text-sm">
              <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-muted-foreground" />{w.email}</p>
              <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-muted-foreground" />{w.phone}</p>
              <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-muted-foreground" />{site?.name}</p>
              <p className="flex items-center gap-2"><Smartphone className="h-3.5 w-3.5 text-muted-foreground" />{device?.model ?? "—"}</p>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="location">Location</TabsTrigger>
              <TabsTrigger value="device">Device</TabsTrigger>
              <TabsTrigger value="violations">Violations</TabsTrigger>
              <TabsTrigger value="documents">Docs</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { l: "Organization", v: org?.name },
                  { l: "Site", v: site?.name },
                  { l: "Check-in", v: w.checkIn },
                  { l: "Check-out", v: w.checkOut },
                  { l: "Last sync", v: w.lastSync },
                  { l: "Last location", v: w.lastLocation.address },
                  { l: "Hours this week", v: `${36 + (w.id.charCodeAt(4) % 8)}h` },
                  { l: "Verification rate", v: "97%" },
                ].map((s) => (
                  <Card key={s.l}><CardContent className="p-4"><p className="text-[11px] text-muted-foreground">{s.l}</p><p className="mt-1 text-sm font-semibold truncate">{s.v}</p></CardContent></Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="attendance" className="mt-4">
              <Card>
                <CardHeader><CardTitle className="text-sm">Last 7 days</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/40 text-muted-foreground text-xs"><tr className="[&>th]:px-4 [&>th]:py-2 [&>th]:text-left"><th>Date</th><th>Check-in</th><th>Check-out</th><th>Hours</th><th>Status</th><th>Verification</th></tr></thead>
                    <tbody>
                      {myAttendance.map((a) => (
                        <tr key={a.id} className="border-t [&>td]:px-4 [&>td]:py-2.5">
                          <td>{a.date}</td><td className="font-mono text-xs">{a.checkIn}</td><td className="font-mono text-xs">{a.checkOut}</td><td>{a.hours}h</td>
                          <td><Badge variant="outline">{a.status}</Badge></td>
                          <td><Badge variant="outline" className={a.verification === "verified" ? "bg-emerald-500/10 text-emerald-700" : a.verification === "failed" ? "bg-rose-500/10 text-rose-700" : "bg-amber-500/10 text-amber-700"}>{a.verification}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="location" className="mt-4">
              <Card><CardContent className="p-6 space-y-3 text-sm">
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Last known: {w.lastLocation.address}</p>
                <p className="text-xs text-muted-foreground font-mono">Lat {w.lastLocation.lat.toFixed(5)}, Lng {w.lastLocation.lng.toFixed(5)}</p>
                <Button asChild size="sm" variant="outline"><Link to="/live-tracking" search={{ worker: w.id }}>Open live tracking →</Link></Button>
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="device" className="mt-4">
              <Card><CardContent className="p-6 grid grid-cols-2 gap-3 text-sm">
                {device ? (<>
                  <div><p className="text-[11px] text-muted-foreground">Device model</p><p className="font-medium">{device.model}</p></div>
                  <div><p className="text-[11px] text-muted-foreground">Device ID</p><p className="font-mono text-xs">{device.deviceId}</p></div>
                  <div><p className="text-[11px] text-muted-foreground">OS</p><p>{device.os}</p></div>
                  <div><p className="text-[11px] text-muted-foreground">Status</p><Badge variant="outline">{device.status}</Badge></div>
                </>) : <p className="text-muted-foreground col-span-2">No device bound</p>}
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="violations" className="mt-4">
              <Card><CardContent className="p-0">
                {myAlerts.length ? myAlerts.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 border-b p-4 last:border-0">
                    <ShieldAlert className="h-4 w-4 text-rose-500" />
                    <div className="flex-1 min-w-0"><p className="text-sm">{a.message}</p><p className="text-[11px] text-muted-foreground">{a.timestamp}</p></div>
                    <Badge variant="outline">{a.severity}</Badge>
                  </div>
                )) : <p className="p-6 text-center text-sm text-muted-foreground">No violations 🎉</p>}
              </CardContent></Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <Card><CardContent className="p-6 space-y-2 text-sm">
                {["ID Proof.pdf", "Onboarding form.pdf", "Safety training certificate.pdf"].map((d) => (
                  <div key={d} className="flex items-center justify-between rounded-md border p-3"><span className="inline-flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" />{d}</span><Button size="sm" variant="ghost">View</Button></div>
                ))}
              </CardContent></Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageShell>
  );
}
