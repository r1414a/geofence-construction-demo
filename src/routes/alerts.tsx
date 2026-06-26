import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/data-table";
import { ShieldAlert, MapPin, WifiOff, LogOut, Clock, Globe, Repeat, Smartphone, FileWarning, Crosshair } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useCollection, alertsStore, workersStore, sitesStore, organizationsStore } from "@/lib/data-store";
import { AlertType, type Alert } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/alerts")({
  head: () => ({ meta: [{ title: "Alerts — Iravya" }] }),
  validateSearch: (s: Record<string, unknown>): { org?: string; site?: string } => ({
    org: typeof s.org === "string" ? s.org : undefined,
    site: typeof s.site === "string" ? s.site : undefined,
  }),
  component: AlertsPage,
});

const sevTone: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-700",
  medium: "bg-amber-500/15 text-amber-700",
  high: "bg-orange-500/15 text-orange-700",
  critical: "bg-rose-500/15 text-rose-700",
};

const typeIcon: Record<string, typeof ShieldAlert> = {
  [AlertType.EXIT_ALERT]: LogOut,
  [AlertType.LATE_MARK]: Clock,
  [AlertType.GPS_OFF]: WifiOff,
  [AlertType.FAKE_LOCATION]: Crosshair,
  [AlertType.IMPOSSIBLE_TRAVEL]: Repeat,
  [AlertType.VPN_DETECTION]: Globe,
  [AlertType.ALTERED_MOBILE_DEVICE]: Smartphone,
  [AlertType.GEOFENCE_EXIT]: MapPin,
  [AlertType.GEOFENCE_BREACH]: ShieldAlert,
  [AlertType.ATTENDANCE_ANOMALY]: FileWarning,
};

const labelOf = (t: string) => t.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

const alertCards: { type: AlertType; label: string; tone: string }[] = [
  { type: AlertType.GEOFENCE_EXIT, label: "Geofence Exits", tone: "text-rose-600 bg-rose-500/10" },
  { type: AlertType.GEOFENCE_BREACH, label: "Geofence Breaches", tone: "text-rose-600 bg-rose-500/10" },
  { type: AlertType.FAKE_LOCATION, label: "Fake Location", tone: "text-fuchsia-600 bg-fuchsia-500/10" },
  { type: AlertType.ALTERED_MOBILE_DEVICE, label: "Altered Devices", tone: "text-orange-600 bg-orange-500/10" },
  { type: AlertType.VPN_DETECTION, label: "VPN Detection", tone: "text-indigo-600 bg-indigo-500/10" },
  { type: AlertType.IMPOSSIBLE_TRAVEL, label: "Impossible Travel", tone: "text-amber-600 bg-amber-500/10" },
  { type: AlertType.GPS_OFF, label: "GPS Off", tone: "text-slate-600 bg-slate-500/10" },
  { type: AlertType.LATE_MARK, label: "Late Marks", tone: "text-amber-600 bg-amber-500/10" },
  { type: AlertType.EXIT_ALERT, label: "Early Exits", tone: "text-sky-600 bg-sky-500/10" },
  { type: AlertType.ATTENDANCE_ANOMALY, label: "Attendance Anomalies", tone: "text-violet-600 bg-violet-500/10" },
];

function AlertsPage() {
  const alerts = useCollection(alertsStore);
  const workers = useCollection(workersStore);
  const sites = useCollection(sitesStore);
  const orgs = useCollection(organizationsStore);
  const search = Route.useSearch();
  const [sev, setSev] = useState<string>("all");
  const [siteFilter, setSiteFilter] = useState<string>(search.site ?? "all");
  const [orgFilter, setOrgFilter] = useState<string>(search.org ?? "all");

  const scopedSites = useMemo(() => orgFilter === "all" ? sites : sites.filter((s) => s.orgId === orgFilter), [orgFilter, sites]);
  const filtered = useMemo(() => alerts.filter((a) => {
    if (sev !== "all" && a.severity !== sev) return false;
    if (siteFilter !== "all" && a.siteId !== siteFilter) return false;
    if (orgFilter !== "all" && !scopedSites.some((s) => s.id === a.siteId)) return false;
    return true;
  }), [alerts, sev, siteFilter, orgFilter, scopedSites]);

  const cols = useMemo<ColumnDef<Alert>[]>(() => [
    { accessorKey: "type", header: "Type",
      cell: ({ row }) => { const Icon = typeIcon[row.original.type] ?? ShieldAlert; return <div className="flex items-center gap-2"><Icon className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{labelOf(row.original.type)}</span></div>; } },
    { accessorKey: "workerId", header: "Worker", cell: ({ row }) => <span className="text-xs">{workers.find((w) => w.id === row.original.workerId)?.name ?? row.original.workerId}</span> },
    { accessorKey: "siteId", header: "Site", cell: ({ row }) => <span className="text-xs">{sites.find((s) => s.id === row.original.siteId)?.name ?? "—"}</span> },
    { accessorKey: "severity", header: "Severity", cell: ({ row }) => <Badge variant="outline" className={sevTone[row.original.severity]}>{row.original.severity}</Badge> },
    { accessorKey: "timestamp", header: "When", cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.timestamp}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant="outline">{row.original.status}</Badge> },
    { id: "actions", header: "",
      cell: ({ row }) => row.original.status !== "resolved" ? (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => { alertsStore.update(row.original.id, { status: "acknowledged" }); toast.success("Acknowledged"); }}>Ack</Button>
          <Button size="sm" variant="ghost" onClick={() => { alertsStore.update(row.original.id, { status: "resolved" }); toast.success("Resolved"); }}>Resolve</Button>
        </div>
      ) : null,
      meta: { className: "text-right" },
    },
  ], [workers, sites]);

  const scopedAlerts = orgFilter === "all" ? alerts : alerts.filter((a) => scopedSites.some((s) => s.id === a.siteId));
  const orgLabel = orgFilter === "all" ? null : orgs.find((o) => o.id === orgFilter)?.name;

  return (
    <PageShell title="Alerts & Violations" subtitle={`${scopedAlerts.filter((a) => a.status === "open").length} open alerts${orgLabel ? ` · ${orgLabel}` : ""}`}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 mb-4">
        {alertCards.map((c) => {
          const count = scopedAlerts.filter((a) => a.type === c.type).length;
          const Icon = typeIcon[c.type];
          return (
            <Card key={c.type}><CardContent className="p-4 flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.tone}`}><Icon className="h-5 w-5" /></div>
              <div><p className="text-[11px] text-muted-foreground">{c.label}</p><p className="text-xl font-semibold">{count}</p></div>
            </CardContent></Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Select value={orgFilter} onValueChange={(v) => { setOrgFilter(v); setSiteFilter("all"); }}>
              <SelectTrigger className="h-9 w-52"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All organizations</SelectItem>{orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={sev} onValueChange={setSev}>
              <SelectTrigger className="h-9 w-40"><SelectValue placeholder="Severity" /></SelectTrigger>
              <SelectContent>{["all", "low", "medium", "high", "critical"].map((s) => <SelectItem key={s} value={s} className="capitalize">{s === "all" ? "All severities" : s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={siteFilter} onValueChange={setSiteFilter}>
              <SelectTrigger className="h-9 w-52"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All sites</SelectItem>{scopedSites.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DataTable columns={cols} data={filtered} searchKey="message" searchPlaceholder="Search alerts…" />
        </CardContent>
      </Card>
    </PageShell>
  );
}
