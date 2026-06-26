import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/data-table";
import { Plus, Pencil, Pause, Play, ArrowLeftRight, Eye, MoreHorizontal, Download } from "lucide-react";
import { toast } from "sonner";
import { useCollection, workersStore, sitesStore, organizationsStore, nextId } from "@/lib/data-store";
import type { Worker } from "@/lib/mock-data";
import type { ColumnDef } from "@tanstack/react-table";

export const Route = createFileRoute("/workers/")({
  head: () => ({ meta: [{ title: "Workers — Iravya Attendance" }] }),
  validateSearch: (s: Record<string, unknown>): { org?: string; site?: string } => ({
    org: typeof s.org === "string" ? s.org : undefined,
    site: typeof s.site === "string" ? s.site : undefined,
  }),
  component: WorkersPage,
});

const attendanceTone: Record<string, string> = {
  present: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  late: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  absent: "bg-rose-500/15 text-rose-700 border-rose-500/30",
  halfday: "bg-sky-500/15 text-sky-700 border-sky-500/30",
};
const deviceTone: Record<string, string> = {
  online: "bg-emerald-500/15 text-emerald-700",
  offline: "bg-slate-500/15 text-slate-700",
  suspicious: "bg-rose-500/15 text-rose-700",
};

function WorkersPage() {
  const allWorkers = useCollection(workersStore);
  const sites = useCollection(sitesStore);
  const orgs = useCollection(organizationsStore);
  const search = Route.useSearch();

  const workers = useMemo(() => allWorkers.filter((w) => {
    if (search.org && w.orgId !== search.org) return false;
    if (search.site && w.siteId !== search.site) return false;
    return true;
  }), [allWorkers, search.org, search.site]);

  const orgLabel = search.org ? orgs.find((o) => o.id === search.org)?.name : null;
  const siteLabel = search.site ? sites.find((s) => s.id === search.site)?.name : null;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);

  const cols = useMemo<ColumnDef<Worker>[]>(() => [
    {
      accessorKey: "name",
      header: "Worker",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/10 text-primary text-xs">{row.original.avatar}</AvatarFallback></Avatar>
          <div className="min-w-0">
            <Link to="/workers/$id" params={{ id: row.original.id }} className="font-medium hover:underline">{row.original.name}</Link>
            <p className="text-[11px] text-muted-foreground font-mono">{row.original.employeeCode ?? row.original.id}</p>
          </div>
        </div>
      ),
    },
    { accessorKey: "department", header: "Department" },
    {
      accessorKey: "orgId", header: "Organization",
      cell: ({ row }) => <span className="text-xs">{orgs.find((o) => o.id === row.original.orgId)?.name ?? "—"}</span>,
    },
    {
      accessorKey: "siteId", header: "Site",
      cell: ({ row }) => <span className="text-xs">{sites.find((s) => s.id === row.original.siteId)?.name ?? "—"}</span>,
    },
    { accessorKey: "phone", header: "Phone", cell: ({ row }) => <span className="font-mono text-xs">{row.original.phone}</span> },
    {
      accessorKey: "attendanceStatus", header: "Attendance",
      cell: ({ row }) => <Badge variant="outline" className={attendanceTone[row.original.attendanceStatus]}>{row.original.attendanceStatus}</Badge>,
    },
    {
      accessorKey: "deviceStatus", header: "Device",
      cell: ({ row }) => <Badge variant="outline" className={deviceTone[row.original.deviceStatus]}>{row.original.deviceStatus}</Badge>,
    },
    { accessorKey: "lastSync", header: "Last sync", cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.lastSync}</span> },
    {
      id: "actions", header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button size="sm" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild><Link to="/workers/$id" params={{ id: row.original.id }}><Eye className="mr-2 h-3.5 w-3.5" />View</Link></DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setEditing(row.original); setOpen(true); }}><Pencil className="mr-2 h-3.5 w-3.5" />Edit</DropdownMenuItem>
            <DropdownMenuSeparator />
            {row.original.status === "active" ? (
              <DropdownMenuItem onClick={() => { workersStore.update(row.original.id, { status: "suspended" }); toast.success("Worker suspended"); }}><Pause className="mr-2 h-3.5 w-3.5" />Suspend</DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => { workersStore.update(row.original.id, { status: "active" }); toast.success("Worker activated"); }}><Play className="mr-2 h-3.5 w-3.5" />Activate</DropdownMenuItem>
            )}
            <DropdownMenuItem><ArrowLeftRight className="mr-2 h-3.5 w-3.5" />Transfer site</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      meta: { className: "w-12 text-right" },
    },
  ], [sites, orgs]);

  const subtitle = [
    `${workers.length} workers`,
    orgLabel && `Org: ${orgLabel}`,
    siteLabel && `Site: ${siteLabel}`,
  ].filter(Boolean).join(" · ");

  return (
    <PageShell
      title="Workers"
      subtitle={subtitle}
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => toast.success("Export started")}><Download className="mr-1.5 h-4 w-4" />Export</Button>
          <Button className="bg-maroon hover:bg-maroon-dark" size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1.5 h-4 w-4" />Add worker</Button>
        </>
      }
    >
      <Card>
        <CardContent className="pt-6">
          <DataTable columns={cols} data={workers} searchKey="name" searchPlaceholder="Search by name, ID, department…" pageSize={10} />
        </CardContent>
      </Card>
      <WorkerDialog open={open} onOpenChange={setOpen} initial={editing} defaultOrgId={search.org} defaultSiteId={search.site} />
    </PageShell>
  );
}

function WorkerDialog({ open, onOpenChange, initial, defaultOrgId, defaultSiteId }: { open: boolean; onOpenChange: (v: boolean) => void; initial: Worker | null; defaultOrgId?: string; defaultSiteId?: string }) {
  const sites = useCollection(sitesStore);
  const orgs = useCollection(organizationsStore);
  const workers = useCollection(workersStore);
  const [v, setV] = useState<Partial<Worker>>(initial ?? {});

  useMemo(() => {
    if (open) setV(initial ?? {
      orgId: defaultOrgId ?? sites[0]?.orgId,
      siteId: defaultSiteId ?? sites.find((s) => s.orgId === (defaultOrgId ?? sites[0]?.orgId))?.id,
      department: "Civil", designation: "Worker",
      attendanceStatus: "present", deviceStatus: "online", status: "active",
      gender: "male", idProofType: "Aadhaar",
      joiningDate: new Date().toISOString().slice(0, 10),
    });
  }, [open]); // eslint-disable-line

  const scopedSites = sites.filter((s) => !v.orgId || s.orgId === v.orgId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.name || !v.email || !v.phone) return;
    if (initial) {
      workersStore.update(initial.id, v);
      toast.success("Worker updated");
    } else {
      const id = nextId("EMP", workers);
      const site = sites.find((s) => s.id === v.siteId)!;
      const w: Worker = {
        id, name: v.name!, email: v.email!, phone: v.phone!,
        department: v.department ?? "Civil", orgId: v.orgId ?? site.orgId, siteId: v.siteId ?? site.id,
        designation: v.designation ?? "Worker", avatar: v.name!.split(" ").map((x) => x[0]).slice(0, 2).join(""),
        attendanceStatus: "present", deviceStatus: "online", status: "active",
        lastLocation: { lat: site.lat, lng: site.lng, address: site.address },
        lastSync: "just now", checkIn: "—", checkOut: "—",
        employeeCode: v.employeeCode, dob: v.dob, gender: v.gender,
        joiningDate: v.joiningDate, bloodGroup: v.bloodGroup,
        address: v.address, city: v.city, state: v.state, pincode: v.pincode,
        emergencyName: v.emergencyName, emergencyPhone: v.emergencyPhone,
        idProofType: v.idProofType, idProofNumber: v.idProofNumber,
      };
      workersStore.add(w);
      toast.success("Worker added");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit worker" : "Add new worker"}</DialogTitle>
          <DialogDescription>Workers are tracked via mobile app with GPS, geofence.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
          {/* Identity */}
          <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Full name *</Label><Input value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} required /></div>
          <div><Label className="mb-1.5 block text-xs">Employee code</Label><Input value={v.employeeCode ?? ""} onChange={(e) => setV({ ...v, employeeCode: e.target.value })} placeholder="EMP-001" /></div>

          <div><Label className="mb-1.5 block text-xs">Email *</Label><Input type="email" value={v.email ?? ""} onChange={(e) => setV({ ...v, email: e.target.value })} required /></div>
          <div><Label className="mb-1.5 block text-xs">Phone *</Label><Input value={v.phone ?? ""} onChange={(e) => setV({ ...v, phone: e.target.value })} required /></div>
          <div><Label className="mb-1.5 block text-xs">Date of birth</Label><Input type="date" value={v.dob ?? ""} onChange={(e) => setV({ ...v, dob: e.target.value })} /></div>

          <div><Label className="mb-1.5 block text-xs">Gender</Label>
            <Select value={v.gender} onValueChange={(x) => setV({ ...v, gender: x as Worker["gender"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["male", "female", "other"].map((g) => <SelectItem key={g} value={g} className="capitalize">{g}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Blood group</Label>
            <Select value={v.bloodGroup} onValueChange={(x) => setV({ ...v, bloodGroup: x })}>
              <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
              <SelectContent>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Joining date</Label><Input type="date" value={v.joiningDate ?? ""} onChange={(e) => setV({ ...v, joiningDate: e.target.value })} /></div>

          {/* Work */}
          <div><Label className="mb-1.5 block text-xs">Department</Label>
            <Select value={v.department} onValueChange={(x) => setV({ ...v, department: x })}>
              <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
              <SelectContent>{["Civil", "Electrical", "Plumbing", "Carpentry", "Welding", "Operations", "Safety", "Supervision"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Designation</Label><Input value={v.designation ?? ""} onChange={(e) => setV({ ...v, designation: e.target.value })} /></div>
          <div />

          <div><Label className="mb-1.5 block text-xs">Organization</Label>
            <Select value={v.orgId} onValueChange={(x) => setV({ ...v, orgId: x, siteId: sites.find((s) => s.orgId === x)?.id })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Site</Label>
            <Select value={v.siteId} onValueChange={(x) => setV({ ...v, siteId: x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{scopedSites.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          {/* Address */}
          <div className="sm:col-span-3"><Label className="mb-1.5 block text-xs">Address</Label><Textarea rows={2} value={v.address ?? ""} onChange={(e) => setV({ ...v, address: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">City</Label><Input value={v.city ?? ""} onChange={(e) => setV({ ...v, city: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">State</Label><Input value={v.state ?? ""} onChange={(e) => setV({ ...v, state: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Pincode</Label><Input value={v.pincode ?? ""} onChange={(e) => setV({ ...v, pincode: e.target.value })} /></div>

          {/* Emergency & ID */}
          <div><Label className="mb-1.5 block text-xs">Emergency contact name</Label><Input value={v.emergencyName ?? ""} onChange={(e) => setV({ ...v, emergencyName: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Emergency phone</Label><Input value={v.emergencyPhone ?? ""} onChange={(e) => setV({ ...v, emergencyPhone: e.target.value })} /></div>
          <div />
          <div><Label className="mb-1.5 block text-xs">ID proof type</Label>
            <Select value={v.idProofType} onValueChange={(x) => setV({ ...v, idProofType: x as Worker["idProofType"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Aadhaar", "PAN", "Driving License", "Passport", "Voter ID"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">ID proof number</Label><Input value={v.idProofNumber ?? ""} onChange={(e) => setV({ ...v, idProofNumber: e.target.value })} /></div>

          <DialogFooter className="sm:col-span-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-maroon hover:bg-maroon-dark">{initial ? "Save changes" : "Create worker"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
