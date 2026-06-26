import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table";
import { CalendarCheck, UserCheck, UserX, Clock, Timer, Download } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { attendance as allAttendance, type AttendanceRecord } from "@/lib/mock-data";
import { useCollection, workersStore, sitesStore } from "@/lib/data-store";
import { toast } from "sonner";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: [{ title: "Attendance — Iravya" }] }),
  validateSearch: (s: Record<string, unknown>): { org?: string; site?: string } => ({
    org: typeof s.org === "string" ? s.org : undefined,
    site: typeof s.site === "string" ? s.site : undefined,
  }),
  component: AttendancePage,
});

const stTone: Record<string, string> = {
  present: "bg-emerald-500/15 text-emerald-700",
  absent: "bg-rose-500/15 text-rose-700",
  late: "bg-amber-500/15 text-amber-700",
  halfday: "bg-sky-500/15 text-sky-700",
};

function AttendancePage() {
  const workers = useCollection(workersStore);
  const sites = useCollection(sitesStore);
  const search = Route.useSearch();
  const [scope, setScope] = useState<"daily" | "weekly" | "monthly">("daily");

  const today = new Date().toISOString().slice(0, 10);
  const scoped = useMemo(() => {
    let rows = allAttendance;
    if (scope === "daily") rows = rows.filter((a) => a.date === today);
    if (search.site) rows = rows.filter((a) => a.siteId === search.site);
    else if (search.org) {
      const orgSiteIds = new Set(sites.filter((s) => s.orgId === search.org).map((s) => s.id));
      rows = rows.filter((a) => orgSiteIds.has(a.siteId));
    }
    return rows;
  }, [scope, today, search.org, search.site, sites]);

  const counts = {
    present: scoped.filter((a) => a.status === "present").length,
    absent: scoped.filter((a) => a.status === "absent").length,
    late: scoped.filter((a) => a.status === "late").length,
    halfday: scoped.filter((a) => a.status === "halfday").length,
    overtime: scoped.filter((a) => a.hours > 9).length,
  };

  const kpiCards = [
    { label: "Present", value: counts.present, icon: UserCheck, tone: "text-emerald-600 bg-emerald-500/10" },
    { label: "Absent", value: counts.absent, icon: UserX, tone: "text-rose-600 bg-rose-500/10" },
    { label: "Late", value: counts.late, icon: Clock, tone: "text-amber-600 bg-amber-500/10" },
    { label: "Half-day", value: counts.halfday, icon: CalendarCheck, tone: "text-sky-600 bg-sky-500/10" },
    { label: "Overtime", value: counts.overtime, icon: Timer, tone: "text-violet-600 bg-violet-500/10" },
  ];

  const cols = useMemo<ColumnDef<AttendanceRecord>[]>(() => [
    { accessorKey: "workerId", header: "Worker",
      cell: ({ row }) => { const w = workers.find((x) => x.id === row.original.workerId); return <div><p className="font-medium">{w?.name ?? row.original.workerId}</p><p className="text-[11px] text-muted-foreground font-mono">{row.original.workerId}</p></div>; } },
    { accessorKey: "siteId", header: "Site", cell: ({ row }) => <span className="text-xs">{sites.find((s) => s.id === row.original.siteId)?.name ?? "—"}</span> },
    { accessorKey: "date", header: "Date" },
    { accessorKey: "checkIn", header: "Check-in", cell: ({ row }) => <span className="font-mono text-xs">{row.original.checkIn}</span> },
    { accessorKey: "checkOut", header: "Check-out", cell: ({ row }) => <span className="font-mono text-xs">{row.original.checkOut}</span> },
    { accessorKey: "hours", header: "Hours", cell: ({ row }) => `${row.original.hours}h` },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant="outline" className={stTone[row.original.status]}>{row.original.status}</Badge> },
    { accessorKey: "verification", header: "Verification",
      cell: ({ row }) => <Badge variant="outline" className={row.original.verification === "verified" ? "bg-emerald-500/10 text-emerald-700" : row.original.verification === "failed" ? "bg-rose-500/10 text-rose-700" : "bg-amber-500/10 text-amber-700"}>{row.original.verification}</Badge> },
  ], [workers, sites]);

  return (
    <PageShell title="Attendance" subtitle="Daily, weekly and monthly attendance with selfie verification" actions={<Button size="sm" variant="outline" onClick={() => toast.success("Exported")}><Download className="mr-1.5 h-4 w-4" />Export</Button>}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 mb-4">
        {kpiCards.map((k) => (
          <Card key={k.label}><CardContent className="p-4 flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${k.tone}`}><k.icon className="h-5 w-5" /></div>
            <div><p className="text-xs text-muted-foreground">{k.label}</p><p className="text-xl font-semibold">{k.value}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <Tabs value={scope} onValueChange={(v) => setScope(v as typeof scope)}>
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
        <TabsContent value={scope} className="mt-4">
          <Card><CardContent className="pt-6"><DataTable columns={cols} data={scoped} searchKey="workerId" searchPlaceholder="Search worker…" pageSize={12} /></CardContent></Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
