import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, Smartphone, CalendarCheck, ShieldQuestion } from "lucide-react";
import { workers, devices, attendance } from "@/lib/mock-data";
import { SUPERVISOR_SITE_ID, useRole } from "@/lib/auth";
import { toast } from "sonner";
import { authorizeRoute } from "@/lib/authorize";

export const Route = createFileRoute("/approvals")({
  head: () => ({ meta: [{ title: "Approvals — Iravya Attendance" }] }),
  // beforeLoad: ({context}) => {
  //     authorizeRoute(context, "/approvals")
  // },
  component: Approvals,
});

type Decision = "pending" | "approved" | "rejected";

function Approvals() {
  const role = useRole();
  if (!role) return <Navigate to="/" />;

  const siteWorkers = workers.filter((w) => w.siteId === SUPERVISOR_SITE_ID);
  const siteDeviceReqs = devices.filter((d) => d.rebindRequests > 0 && siteWorkers.some((w) => w.id === d.workerId));
  const attendanceEdits = attendance
    .filter((a) => a.siteId === SUPERVISOR_SITE_ID && a.verification === "failed")
    .slice(0, 8);
  const leaveRequests = siteWorkers.slice(0, 5).map((w, i) => ({
    id: `LV-${i}`,
    worker: w,
    type: i % 2 === 0 ? "Sick Leave" : "Personal Leave",
    from: `2026-06-${(16 + i).toString().padStart(2, "0")}`,
    to: `2026-06-${(17 + i).toString().padStart(2, "0")}`,
    reason: i % 2 === 0 ? "Medical appointment" : "Family event",
  }));

  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const decide = (id: string, d: Decision, label: string) => {
    setDecisions((m) => ({ ...m, [id]: d }));
    toast.success(`${label} ${d === "approved" ? "approved" : "rejected"}`);
  };

  const StatusBadge = ({ id }: { id: string }) => {
    const d = decisions[id] ?? "pending";
    if (d === "approved") return <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20">Approved</Badge>;
    if (d === "rejected") return <Badge className="bg-rose-500/15 text-rose-600 hover:bg-rose-500/20">Rejected</Badge>;
    return <Badge variant="outline">Pending</Badge>;
  };

  const Actions = ({ id, label }: { id: string; label: string }) =>
    decisions[id] ? null : (
      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" className="gap-1" onClick={() => decide(id, "rejected", label)}>
          <XCircle className="h-3.5 w-3.5" /> Reject
        </Button>
        <Button size="sm" className="gap-1" onClick={() => decide(id, "approved", label)}>
          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
        </Button>
      </div>
    );

  return (
    <PageShell title="Approvals" subtitle="Review device, attendance and leave requests at your site">
      <Tabs defaultValue="devices" className="space-y-4">
        <TabsList>
          <TabsTrigger value="devices" className="gap-2"><Smartphone className="h-4 w-4" /> Device rebinds ({siteDeviceReqs.length})</TabsTrigger>
          <TabsTrigger value="attendance" className="gap-2"><CalendarCheck className="h-4 w-4" /> Attendance edits ({attendanceEdits.length})</TabsTrigger>
          <TabsTrigger value="leave" className="gap-2"><ShieldQuestion className="h-4 w-4" /> Leave requests ({leaveRequests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="devices">
          <Card>
            <CardHeader><CardTitle>Device rebind requests</CardTitle><CardDescription>Worker is asking to switch their bound device</CardDescription></CardHeader>
            <CardContent>
              <div className="divide-y">
                {siteDeviceReqs.map((d) => {
                  const w = workers.find((x) => x.id === d.workerId)!;
                  return (
                    <div key={d.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9"><AvatarFallback className="bg-violet-500/15 text-violet-600 text-xs">{w.avatar}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{w.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{d.model} · {d.deviceId} · {d.os}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge id={d.id} />
                        <Actions id={d.id} label="Device rebind" />
                      </div>
                    </div>
                  );
                })}
                {siteDeviceReqs.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No pending device rebinds.</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader><CardTitle>Attendance edit requests</CardTitle><CardDescription>Failed verification — supervisor adjustment</CardDescription></CardHeader>
            <CardContent>
              <div className="divide-y">
                {attendanceEdits.map((a) => {
                  const w = workers.find((x) => x.id === a.workerId);
                  if (!w) return null;
                  return (
                    <div key={a.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9"><AvatarFallback className="bg-amber-500/15 text-amber-600 text-xs">{w.avatar}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{w.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{a.date} · In {a.checkIn} · Out {a.checkOut} · {a.hours}h</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge id={a.id} />
                        <Actions id={a.id} label="Attendance edit" />
                      </div>
                    </div>
                  );
                })}
                {attendanceEdits.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No attendance edit requests.</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leave">
          <Card>
            <CardHeader><CardTitle>Leave requests</CardTitle><CardDescription>Pending approval from your team</CardDescription></CardHeader>
            <CardContent>
              <div className="divide-y">
                {leaveRequests.map((lv) => (
                  <div key={lv.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-9 w-9"><AvatarFallback className="bg-sky-500/15 text-sky-600 text-xs">{lv.worker.avatar}</AvatarFallback></Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{lv.worker.name} · {lv.type}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{lv.from} → {lv.to} · {lv.reason}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge id={lv.id} />
                      <Actions id={lv.id} label="Leave request" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
