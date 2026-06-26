import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Smartphone, WifiOff, ShieldAlert, RefreshCw, Ban, Eye } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useCollection, devicesStore, workersStore } from "@/lib/data-store";
import type { Device } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/devices")({
  head: () => ({ meta: [{ title: "Devices — Iravya" }] }),
  component: DevicesPage,
});

const stTone: Record<string, string> = {
  online: "bg-emerald-500/15 text-emerald-700",
  offline: "bg-slate-500/15 text-slate-700",
  suspicious: "bg-rose-500/15 text-rose-700",
};

function DevicesPage() {
  const devices = useCollection(devicesStore);
  const workers = useCollection(workersStore);

  const kpis = [
    { label: "Registered devices", value: devices.length, icon: Smartphone, tone: "text-sky-600 bg-sky-500/10" },
    { label: "Offline devices", value: devices.filter((d) => d.status === "offline").length, icon: WifiOff, tone: "text-slate-600 bg-slate-500/10" },
    { label: "Suspicious devices", value: devices.filter((d) => d.status === "suspicious").length, icon: ShieldAlert, tone: "text-rose-600 bg-rose-500/10" },
    { label: "Rebind requests", value: devices.filter((d) => d.rebindRequests > 0).length, icon: RefreshCw, tone: "text-amber-600 bg-amber-500/10" },
  ];

  const cols = useMemo<ColumnDef<Device>[]>(() => [
    { accessorKey: "workerId", header: "Worker", cell: ({ row }) => <span className="font-medium">{workers.find((w) => w.id === row.original.workerId)?.name ?? row.original.workerId}</span> },
    { accessorKey: "model", header: "Model" },
    { accessorKey: "deviceId", header: "Device ID", cell: ({ row }) => <span className="font-mono text-xs">{row.original.deviceId}</span> },
    { accessorKey: "os", header: "OS" },
    { accessorKey: "lastSync", header: "Last sync", cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.lastSync}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant="outline" className={stTone[row.original.status]}>{row.original.status}</Badge> },
    { id: "actions", header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => toast.message(`Viewing ${row.original.deviceId}`)}><Eye className="h-3.5 w-3.5" /></Button>
          <Button size="sm" variant="ghost" onClick={() => { devicesStore.update(row.original.id, { status: "online", rebindRequests: 0 }); toast.success("Device rebound"); }}><RefreshCw className="h-3.5 w-3.5" /></Button>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { devicesStore.update(row.original.id, { status: "offline" }); toast.success("Device disabled"); }}><Ban className="h-3.5 w-3.5" /></Button>
        </div>
      ),
      meta: { className: "text-right" },
    },
  ], [workers]);

  return (
    <PageShell title="Devices" subtitle="Mobile binding, integrity & rebind requests">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 mb-4">
        {kpis.map((k) => (
          <Card key={k.label}><CardContent className="p-4 flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${k.tone}`}><k.icon className="h-5 w-5" /></div>
            <div><p className="text-xs text-muted-foreground">{k.label}</p><p className="text-xl font-semibold">{k.value}</p></div>
          </CardContent></Card>
        ))}
      </div>
      <Card><CardContent className="pt-6"><DataTable columns={cols} data={devices} searchKey="model" searchPlaceholder="Search by model, device ID…" /></CardContent></Card>
    </PageShell>
  );
}
