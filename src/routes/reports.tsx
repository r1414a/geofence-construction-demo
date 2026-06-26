import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, FileSpreadsheet, FileType, Users, Building2, ShieldAlert, Wallet } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — Iravya" }] }),
  component: ReportsPage,
});

const reports = [
  // { id: "attendance", title: "Attendance Report", desc: "Daily, weekly and monthly attendance summary", icon: Users, tone: "text-sky-600 bg-sky-500/10" },
  // { id: "payroll", title: "Payroll Report", desc: "Hours worked, overtime & deductions ready for payroll", icon: Wallet, tone: "text-emerald-600 bg-emerald-500/10" },
  { id: "worker", title: "Worker Report", desc: "Per-worker performance, presence & violations", icon: Users, tone: "text-indigo-600 bg-indigo-500/10" },
  { id: "site", title: "Site Report", desc: "Site-level attendance and productivity metrics", icon: Building2, tone: "text-violet-600 bg-violet-500/10" },
  { id: "violation", title: "Violation Report", desc: "All geofence, device & verification violations", icon: ShieldAlert, tone: "text-rose-600 bg-rose-500/10" },
];

const formats = [
  { id: "pdf", label: "PDF", icon: FileType, tone: "text-rose-600 bg-rose-500/10" },
  { id: "xlsx", label: "Excel", icon: FileSpreadsheet, tone: "text-emerald-600 bg-emerald-500/10" },
  { id: "csv", label: "CSV", icon: FileText, tone: "text-sky-600 bg-sky-500/10" },
];

function ReportsPage() {
  const exportReport = (rid: string, fmt: string) => toast.success(`Generating ${rid} report as ${fmt.toUpperCase()}…`);

  return (
    <PageShell title="Reports" subtitle="Export attendance, payroll, sites and compliance reports">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${r.tone}`}><r.icon className="h-5 w-5" /></div>
                <div><CardTitle className="text-base">{r.title}</CardTitle><CardDescription className="text-xs">{r.desc}</CardDescription></div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {formats.map((f) => (
                  <Button key={f.id} size="sm" variant="outline" onClick={() => exportReport(r.id, f.id)}>
                    <f.icon className={`mr-1.5 h-3.5 w-3.5`} />
                    {f.label}
                  </Button>
                ))}
                <Badge variant="outline" className="ml-auto self-center text-[10px]">Updated daily</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-sm">Recent exports</CardTitle></CardHeader>
        <CardContent className="p-0">
          {[
            { name: "Attendance_Jun_2026.xlsx", at: "2 hours ago" },
            { name: "Violations_Q2.pdf", at: "Yesterday" },
            { name: "Payroll_May_2026.csv", at: "3 days ago" },
          ].map((e) => (
            <div key={e.name} className="flex items-center justify-between border-b p-4 last:border-0">
              <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /><div><p className="text-sm font-medium">{e.name}</p><p className="text-[11px] text-muted-foreground">{e.at}</p></div></div>
              <Button size="sm" variant="ghost"><Download className="h-3.5 w-3.5" /></Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageShell>
  );
}
