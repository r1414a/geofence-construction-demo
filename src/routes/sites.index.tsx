import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useRef } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DataTable } from "@/components/data-table";
import { Plus, Pencil, Trash2, Eye, Upload, Download, ArrowLeft, UserPlus, UserCog, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { useCollection, sitesStore, organizationsStore, workersStore, nextId } from "@/lib/data-store";
import type { Site, Worker } from "@/lib/mock-data";
import { useRole } from "@/lib/auth";
import { authorizeRoute } from "@/lib/authorize";

export const Route = createFileRoute("/sites/")({
  head: () => ({ meta: [{ title: "Sites — Iravya" }] }),
  // beforeLoad: ({context}) => {
  //     authorizeRoute(context, "/sites")
  // },
  validateSearch: (s: Record<string, unknown>): { org?: string } => ({
    org: typeof s.org === "string" ? s.org : undefined,
  }),
  component: SitesPage,
});

function SitesPage() {
  const allSites = useCollection(sitesStore);
  const orgs = useCollection(organizationsStore);
  const workers = useCollection(workersStore);
  const role = useRole();
  const search = Route.useSearch();
  const canManage = role !== "supervisor";

  const sites = useMemo(() => search.org ? allSites.filter((s) => s.orgId === search.org) : allSites, [allSites, search.org]);
  const orgLabel = search.org ? orgs.find((o) => o.id === search.org)?.name : null;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Site | null>(null);
  const [importingSite, setImportingSite] = useState<Site | null>(null);
  const [assigningSite, setAssigningSite] = useState<Site | null>(null);


  const cols = useMemo<ColumnDef<Site>[]>(() => [
    {
      accessorKey: "name", header: "Site",
      cell: ({ row }) => (
        <div>
          <Link to="/sites/$id" params={{ id: row.original.id }} className="font-medium hover:underline">{row.original.name}</Link>
          <p className="text-[11px] text-muted-foreground font-mono">{row.original.siteCode ?? row.original.id}</p>
        </div>
      ),
    },
    { accessorKey: "address", header: "Address", cell: ({ row }) => <span className="text-xs">{row.original.address}</span> },
    {
      accessorKey: "orgId", header: "Organization",
      cell: ({ row }) => <span className="text-xs">{orgs.find((o) => o.id === row.original.orgId)?.name ?? "—"}</span>,
    },
    {
      id: "supervisor", header: "Supervisor",
      cell: ({ row }) => <span className="text-xs">{workers.find((w) => w.id === row.original.supervisorId)?.name ?? row.original.managerName ?? "—"}</span>,
    },
    {
      id: "shift", header: "Shift",
      cell: ({ row }) => <span className="text-xs font-mono">{row.original.startTime && row.original.endTime ? `${row.original.startTime}–${row.original.endTime}` : "—"}</span>,
    },
    { accessorKey: "workersAssigned", header: "Workers" },
    {
      accessorKey: "attendancePct", header: "Attendance",
      cell: ({ row }) => <Badge variant="outline" className={row.original.attendancePct >= 85 ? "bg-emerald-500/10 text-emerald-700" : row.original.attendancePct >= 70 ? "bg-amber-500/10 text-amber-700" : "bg-rose-500/10 text-rose-700"}>{row.original.attendancePct}%</Badge>,
    },
    {
      accessorKey: "status", header: "Status",
      cell: ({ row }) => <Badge variant="outline" className={row.original.status === "active" ? "bg-emerald-500/10 text-emerald-700" : "bg-slate-500/10 text-slate-700"}>{row.original.status}</Badge>,
    },
    {
      id: "actions", header: "",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button asChild size="sm" variant="ghost" title="View"><Link to="/sites/$id" params={{ id: row.original.id }}><Eye className="h-3.5 w-3.5" /></Link></Button>
          {canManage && <Button size="sm" variant="ghost" title="Edit" onClick={() => { setEditing(row.original); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /></Button>}
          {canManage && (
              <Button
                size="sm"
                variant="ghost"
                title="Assign supervisor"
                className={!row.original.supervisorId ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" : "text-sky-600 hover:text-sky-700 hover:bg-sky-50"}
                onClick={() => setAssigningSite(row.original)}
              >
                <UserCog className="h-3.5 w-3.5" />
              </Button>
            )}
          {canManage && <Button size="sm" variant="ghost" title="Import workers" onClick={() => setImportingSite(row.original)}><Upload className="h-3.5 w-3.5" /></Button>}
          {canManage && <Button size="sm" variant="ghost" className="text-destructive" title="Delete" onClick={() => { sitesStore.remove(row.original.id); toast.success("Site removed"); }}><Trash2 className="h-3.5 w-3.5" /></Button>}
        </div>
      ),
      meta: { className: "text-right" },
    },
  ], [orgs, workers, canManage]);

  return (
    <PageShell
      title="Sites"
      subtitle={`${sites.length} sites${orgLabel ? ` · ${orgLabel}` : ""}`}
      actions={
        canManage 
        ? 
        <div className="space-x-2">
          <Button asChild size="sm" variant="outline"><Link to="/home"><ArrowLeft className="mr-1.5 h-4 w-4" />Back</Link></Button>
        
        <Button className="bg-maroon hover:bg-maroon-dark" size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1.5 h-4 w-4" />New site</Button> 
        </div>
        : null}
    >
      <Card><CardContent className="pt-6"><DataTable columns={cols} data={sites} searchKey="name" searchPlaceholder="Search sites…" /></CardContent></Card>
      {canManage && <SiteDialog open={open} onOpenChange={setOpen} initial={editing} defaultOrgId={search.org} />}
      {canManage && importingSite && <ImportWorkersDialog site={importingSite} onClose={() => setImportingSite(null)} />}
        {canManage && assigningSite && (
        <AssignSupervisorDialog site={assigningSite} onClose={() => setAssigningSite(null)} />
      )}
    </PageShell>
  );
}

function AssignSupervisorDialog({ site, onClose }: { site: Site; onClose: () => void }) {
  const workers = useCollection(workersStore);
  const allSites = useCollection(sitesStore);
  const [mode, setMode] = useState<"assign" | "create">("assign");

  // All workers in this org who are supervisors / engineers / foremen
  const orgSupervisors = workers.filter(
    (w) =>
      w.orgId === site.orgId &&
      ["Supervisor", "Site Engineer", "Foreman"].includes(w.designation)
  );

  // Create-new-supervisor form state
  const [newSup, setNewSup] = useState<Partial<Worker>>({
    designation: "Supervisor",
    department: "Civil",
    status: "active",
  });

  const assignSupervisor = (workerId: string) => {
    sitesStore.update(site.id, { supervisorId: workerId });
    const worker = workers.find((w) => w.id === workerId)!;
    toast.success(`${worker.name} assigned as supervisor for ${site.name}`);
    onClose();
  };

  const removeSupervisor = () => {
    sitesStore.update(site.id, { supervisorId: undefined });
    toast.success("Supervisor removed from site");
    onClose();
  };

  const createAndAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSup.name || !newSup.phone) return;
    const id = nextId("EMP", workers);
    const worker: Worker = {
      id,
      name: newSup.name!,
      email: newSup.email ?? "",
      phone: newSup.phone!,
      department: newSup.department ?? "Civil",
      designation: newSup.designation ?? "Supervisor",
      orgId: site.orgId,
      siteId: site.id,
      avatar: newSup.name!.split(" ").map((x) => x[0]).slice(0, 2).join(""),
      attendanceStatus: "absent",
      deviceStatus: "offline",
      status: "active",
      lastLocation: { lat: site.lat, lng: site.lng, address: site.address },
      lastSync: "never",
      checkIn: "—",
      checkOut: "—",
      joiningDate: new Date().toISOString().slice(0, 10),
    };
    workersStore.add(worker);
    sitesStore.update(site.id, { supervisorId: id });
    toast.success(`${worker.name} created and assigned as supervisor for ${site.name}`);
    onClose();
  };

  const currentSupervisor = workers.find((w) => w.id === site.supervisorId);

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-primary" />
            Supervisor — {site.name}
          </DialogTitle>
          <DialogDescription>
            Assign an existing supervisor or create a new one for this site.
          </DialogDescription>
        </DialogHeader>

        {/* Current supervisor banner */}
        {currentSupervisor && (
          <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">
                {currentSupervisor.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-800">{currentSupervisor.name}</p>
                <p className="text-xs text-emerald-600">{currentSupervisor.designation} · {currentSupervisor.department}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">Current</Badge>
              <Button size="sm" variant="ghost" className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 h-7 text-xs" onClick={removeSupervisor}>
                Remove
              </Button>
            </div>
          </div>
        )}

        {!currentSupervisor && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            No supervisor assigned to this site yet.
          </div>
        )}

        {/* Tab toggle */}
        <div className="flex rounded-lg border p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode("assign")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === "assign" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Assign existing
          </button>
          <button
            type="button"
            onClick={() => setMode("create")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === "create" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Create new supervisor
          </button>
        </div>

        {/* Assign existing */}
        {mode === "assign" && (
          <div className="space-y-2">
            {orgSupervisors.length === 0 ? (
              <div className="rounded-lg border border-dashed py-8 text-center">
                <UserCog className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">No supervisors found in this organization.</p>
                <p className="text-xs text-muted-foreground mt-1">Switch to "Create new supervisor" to add one.</p>
              </div>
            ) : (
              orgSupervisors.map((w) => {
                const assignedSite = allSites.find((s) => s.supervisorId === w.id && s.id !== site.id);
                const isCurrent = site.supervisorId === w.id;
                return (
                  <div
                    key={w.id}
                    className={`flex items-center justify-between rounded-lg border px-4 py-3 transition-colors ${
                      isCurrent ? "border-emerald-300 bg-emerald-50" : "hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {w.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{w.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {w.designation} · {w.department}
                          {assignedSite && (
                            <span className="ml-1 text-amber-600">· also at {assignedSite.name}</span>
                          )}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={isCurrent ? "outline" : "default"}
                      className={isCurrent ? "" : "bg-maroon hover:bg-maroon-dark h-7 text-xs"}
                      disabled={isCurrent}
                      onClick={() => assignSupervisor(w.id)}
                    >
                      {isCurrent ? "Assigned" : "Assign"}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Create new supervisor */}
        {mode === "create" && (
          <form onSubmit={createAndAssign} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="mb-1.5 block text-xs">Full name *</Label>
              <Input
                value={newSup.name ?? ""}
                onChange={(e) => setNewSup({ ...newSup, name: e.target.value })}
                placeholder="e.g. Ravi Sharma"
                required
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Phone *</Label>
              <Input
                value={newSup.phone ?? ""}
                onChange={(e) => setNewSup({ ...newSup, phone: e.target.value })}
                placeholder="+91 98123 45678"
                required
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Email</Label>
              <Input
                type="email"
                value={newSup.email ?? ""}
                onChange={(e) => setNewSup({ ...newSup, email: e.target.value })}
                placeholder="ravi@example.com"
              />
            </div>
            {/* <div>
              <Label className="mb-1.5 block text-xs">Designation</Label>
              <Select
                value={newSup.designation}
                onValueChange={(x) => setNewSup({ ...newSup, designation: x as Worker["designation"] })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Supervisor", "Site Engineer", "Foreman"].map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">Department</Label>
              <Select
                value={newSup.department}
                onValueChange={(x) => setNewSup({ ...newSup, department: x })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Civil", "Electrical", "Mechanical", "Safety", "Admin"].map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div> */}
            <DialogFooter className="sm:col-span-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" className="bg-maroon hover:bg-maroon-dark">
                <UserPlus className="mr-1.5 h-4 w-4" />Create & assign
              </Button>
            </DialogFooter>
          </form>
        )}

        {mode === "assign" && (
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SiteDialog({ open, onOpenChange, initial, defaultOrgId }: { open: boolean; onOpenChange: (v: boolean) => void; initial: Site | null; defaultOrgId?: string }) {
  const orgs = useCollection(organizationsStore);
  const sites = useCollection(sitesStore);
  const workers = useCollection(workersStore);
  const [v, setV] = useState<Partial<Site>>(initial ?? {});
  useMemo(() => {
    if (open) setV(initial ?? {
      name: "", address: "", lat: 12.97, lng: 77.59, radius: 150,
      orgId: defaultOrgId ?? orgs[0]?.id, status: "active",
      workersAssigned: 0, activeWorkers: 0, attendancePct: 0,
      siteType: "construction", startTime: "08:00", endTime: "18:00",
      startDate: new Date().toISOString().slice(0, 10),
    });
  }, [open]); // eslint-disable-line

  const orgSupervisors = workers.filter((w) => w.orgId === v.orgId && (w.designation === "Supervisor" || w.designation === "Site Engineer" || w.designation === "Foreman"));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.name || !v.address) return;
    if (initial) { sitesStore.update(initial.id, v); toast.success("Site updated"); }
    else {
      const id = nextId("SITE", sites);
      sitesStore.add({
        id, orgId: v.orgId!, name: v.name!, address: v.address!,
        lat: Number(v.lat), lng: Number(v.lng), radius: Number(v.radius) || 150,
        workersAssigned: 0, activeWorkers: 0, attendancePct: 0, status: "active",
        siteCode: v.siteCode, siteType: v.siteType, city: v.city, state: v.state, pincode: v.pincode,
        // startDate: v.startDate, endDate: v.endDate,
         startTime: v.startTime, endTime: v.endTime,
        managerName: v.managerName, managerPhone: v.managerPhone, supervisorId: v.supervisorId,
        contactPhone: v.contactPhone,
      });
      toast.success("Site created");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{initial ? "Edit site" : "New site"}</DialogTitle><DialogDescription>Define a geofenced site with shift window and assigned supervisor.</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Site name *</Label><Input value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} required /></div>
          <div><Label className="mb-1.5 block text-xs">Site code</Label><Input value={v.siteCode ?? ""} onChange={(e) => setV({ ...v, siteCode: e.target.value })} placeholder="WT-A-01" /></div>

          <div><Label className="mb-1.5 block text-xs">Organization *</Label>
            <Select value={v.orgId} onValueChange={(x) => setV({ ...v, orgId: x, supervisorId: undefined })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Site type</Label>
            <Select value={v.siteType} onValueChange={(x) => setV({ ...v, siteType: x as Site["siteType"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["construction", "office", "warehouse", "factory", "other"].map((d) => <SelectItem key={d} value={d} className="capitalize">{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Status</Label>
            <Select value={v.status} onValueChange={(x) => setV({ ...v, status: x as Site["status"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["active", "inactive"].map((d) => <SelectItem key={d} value={d} className="capitalize">{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-3"><Label className="mb-1.5 block text-xs">Address *</Label><Textarea rows={2} value={v.address ?? ""} onChange={(e) => setV({ ...v, address: e.target.value })} required /></div>
          <div><Label className="mb-1.5 block text-xs">City</Label><Input value={v.city ?? ""} onChange={(e) => setV({ ...v, city: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">State</Label><Input value={v.state ?? ""} onChange={(e) => setV({ ...v, state: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Pincode</Label><Input value={v.pincode ?? ""} onChange={(e) => setV({ ...v, pincode: e.target.value })} /></div>

          <div><Label className="mb-1.5 block text-xs">Latitude</Label><Input type="number" step="0.0001" value={v.lat ?? 0} onChange={(e) => setV({ ...v, lat: Number(e.target.value) })} /></div>
          <div><Label className="mb-1.5 block text-xs">Longitude</Label><Input type="number" step="0.0001" value={v.lng ?? 0} onChange={(e) => setV({ ...v, lng: Number(e.target.value) })} /></div>
          <div><Label className="mb-1.5 block text-xs">Geofence radius (m)</Label><Input type="number" value={v.radius ?? 150} onChange={(e) => setV({ ...v, radius: Number(e.target.value) })} /></div>

          {/* <div><Label className="mb-1.5 block text-xs">Start date</Label><Input type="date" value={v.startDate ?? ""} onChange={(e) => setV({ ...v, startDate: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">End date</Label><Input type="date" value={v.endDate ?? ""} onChange={(e) => setV({ ...v, endDate: e.target.value })} /></div> */}
          {/* <div /> */}
          <div><Label className="mb-1.5 block text-xs">Shift start time</Label><Input type="time" value={v.startTime ?? ""} onChange={(e) => setV({ ...v, startTime: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Shift end time</Label><Input type="time" value={v.endTime ?? ""} onChange={(e) => setV({ ...v, endTime: e.target.value })} /></div>
          <div />

          <div><Label className="mb-1.5 block text-xs">Assigned site supervisor</Label>
            <Select value={v.supervisorId ?? "none"} onValueChange={(x) => setV({ ...v, supervisorId: x === "none" ? undefined : x })}>
              <SelectTrigger><SelectValue placeholder="Pick supervisor" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Unassigned —</SelectItem>
                {orgSupervisors.map((w) => <SelectItem key={w.id} value={w.id}>{w.name} · {w.designation}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Manager name (fallback)</Label><Input value={v.managerName ?? ""} onChange={(e) => setV({ ...v, managerName: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Manager phone</Label><Input value={v.managerPhone ?? ""} onChange={(e) => setV({ ...v, managerPhone: e.target.value })} /></div>

          <div><Label className="mb-1.5 block text-xs">Site contact phone</Label><Input value={v.contactPhone ?? ""} onChange={(e) => setV({ ...v, contactPhone: e.target.value })} /></div>

          <DialogFooter className="sm:col-span-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button className="bg-maroon hover:bg-maroon-dark" type="submit">{initial ? "Save" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ImportWorkersDialog({ site, onClose }: { site: Site; onClose: () => void }) {
  const allWorkers = useCollection(workersStore);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [csv, setCsv] = useState<string>("name,email,phone,department,designation\nRavi Kumar,ravi@example.com,+919812345678,Civil,Worker\nAsha Patel,asha@example.com,+919898989898,Electrical,Supervisor");
  const [parsed, setParsed] = useState<Partial<Worker>[]>([]);

  const onFile = async (f: File | null) => {
    if (!f) return;
    const t = await f.text();
    setCsv(t);
  };

  const preview = () => {
    const lines = csv.trim().split(/\r?\n/);
    if (!lines.length) return;
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const rows: Partial<Worker>[] = lines.slice(1).map((ln) => {
      const cols = ln.split(",").map((c) => c.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = cols[i] ?? ""; });
      return {
        name: row.name, email: row.email, phone: row.phone,
        department: row.department || "Civil",
        designation: row.designation || "Worker",
      };
    }).filter((r) => r.name);
    setParsed(rows);
    toast.success(`Parsed ${rows.length} rows`);
  };

  const doImport = () => {
    if (!parsed.length) { toast.error("Click Preview first"); return; }
    let n = allWorkers;
    parsed.forEach((r) => {
      const id = nextId("EMP", n);
      const w: Worker = {
        id, name: r.name!, email: r.email ?? "", phone: r.phone ?? "",
        department: r.department ?? "Civil", orgId: site.orgId, siteId: site.id,
        designation: r.designation ?? "Worker",
        avatar: r.name!.split(" ").map((x) => x[0]).slice(0, 2).join(""),
        attendanceStatus: "present", deviceStatus: "online", status: "active",
        lastLocation: { lat: site.lat, lng: site.lng, address: site.address },
        lastSync: "just now", checkIn: "—", checkOut: "—",
        joiningDate: new Date().toISOString().slice(0, 10),
      };
      workersStore.add(w);
      n = [w, ...n];
    });
    toast.success(`Imported ${parsed.length} workers to ${site.name}`);
    onClose();
  };

  const downloadTemplate = () => {
    const blob = new Blob(["name,email,phone,department,designation,employeeCode,dob,gender,joiningDate,address\nJohn Doe,john@example.com,+919812345678,Civil,Worker,EMP-001,1990-01-15,male,2024-01-01,Bangalore\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "worker-import-template.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk import workers — {site.name}</DialogTitle>
          <DialogDescription>Upload or paste CSV. All workers will be assigned to this site.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="mr-1.5 h-4 w-4" />Upload CSV</Button>
            <Button type="button" variant="outline" size="sm" onClick={downloadTemplate}><Download className="mr-1.5 h-4 w-4" />Template</Button>
            <Button type="button" variant="secondary" size="sm" onClick={preview}>Preview</Button>
          </div>
          <Textarea rows={8} value={csv} onChange={(e) => setCsv(e.target.value)} className="font-mono text-xs" />
          {parsed.length > 0 && (
            <div className="rounded-md border">
              <p className="border-b bg-muted/40 px-3 py-2 text-xs font-medium">{parsed.length} workers ready</p>
              <ul className="max-h-40 overflow-y-auto divide-y text-xs">
                {parsed.map((p, i) => <li key={i} className="px-3 py-1.5">{p.name} · {p.department} · {p.designation}</li>)}
              </ul>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={doImport} disabled={!parsed.length}>Import {parsed.length || ""} workers</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
