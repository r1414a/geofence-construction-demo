import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { auditLogs, type AuditLog } from "@/lib/mock-data";
import { Search } from "lucide-react";

export const Route = createFileRoute("/audit-logs")({
  head: () => ({ meta: [{ title: "Audit logs — Iravya" }] }),
  component: AuditPage,
});

function AuditPage() {
  const [mod, setMod] = useState("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => auditLogs.filter((l) => (mod === "all" || l.module === mod) && (!q || l.user.toLowerCase().includes(q.toLowerCase()) || l.action.toLowerCase().includes(q.toLowerCase()))), [mod, q]);

  const cols: ColumnDef<AuditLog>[] = [
    { accessorKey: "user", header: "User" },
    { accessorKey: "action", header: "Action" },
    { accessorKey: "module", header: "Module" },
    { accessorKey: "date", header: "Date", cell: ({ row }) => <span className="font-mono text-xs">{row.original.date}</span> },
    { accessorKey: "ip", header: "IP", cell: ({ row }) => <span className="font-mono text-xs">{row.original.ip}</span> },
    { accessorKey: "device", header: "Device", cell: ({ row }) => <span className="text-xs">{row.original.device}</span> },
  ];

  return (
    <PageShell title="Audit Logs" subtitle="Every privileged action across the platform">
      <Card>
        <CardContent className="pt-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="relative"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search user or action…" className="h-9 w-64 pl-8" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Select value={mod} onValueChange={setMod}>
              <SelectTrigger className="h-9 w-40"><SelectValue /></SelectTrigger>
              <SelectContent>{["all", "Workers", "Sites", "Devices", "Attendance", "Reports", "Alerts"].map((m) => <SelectItem key={m} value={m}>{m === "all" ? "All modules" : m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DataTable columns={cols} data={filtered} />
        </CardContent>
      </Card>
    </PageShell>
  );
}
