// import { createFileRoute, Link } from "@tanstack/react-router";
// import { useState, useMemo } from "react";
// import { PageShell } from "@/components/page-shell";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
// import { Plus, Pencil, Pause, Building2, Users, MapPin, AlertTriangle, BarChart3, CalendarCheck } from "lucide-react";
// import { toast } from "sonner";
// import { useCollection, organizationsStore, nextId } from "@/lib/data-store";
// import type { Organization } from "@/lib/mock-data";
// import { authorizeRoute } from "@/lib/authorize";


// export const Route = createFileRoute("/_protected/organizations")({
//   head: () => ({ meta: [{ title: "Organizations — Iravya" }] }),
//   beforeLoad: ({context}) => {
//     authorizeRoute(context, "/organizations")
//   },
//   component: OrgsPage,
// });

// const subTone: Record<string, string> = {
//   active: "bg-emerald-500/15 text-emerald-700",
//   trial: "bg-sky-500/15 text-sky-700",
//   suspended: "bg-rose-500/15 text-rose-700",
// };

// function OrgsPage() {
//   const orgs = useCollection(organizationsStore);
//   const [open, setOpen] = useState(false);
//   const [editing, setEditing] = useState<Organization | null>(null);
//   const [query, setQuery] = useState("");

//   const filtered = useMemo(() => orgs.filter((o) => !query || o.name.toLowerCase().includes(query.toLowerCase())), [orgs, query]);

//   return (
//     <PageShell
//       title="Organizations"
//       subtitle={`${orgs.length} tenants on the platform`}
//       actions={<Button className="bg-maroon hover:bg-maroon-dark" size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="mr-1.5 h-4 w-4" />New organization</Button>}
//     >
//       <div className="mb-4 flex items-center gap-3">
//         <Input placeholder="Search organizations…" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-sm" />
//       </div>

//       <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//         {filtered.map((o) => (
//           <Card key={o.id} className="overflow-hidden">
//             <CardHeader className="pb-3">
//               <div className="flex items-start justify-between">
//                 <div className="flex items-center gap-3">
//                   <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
//                   <div>
//                     <CardTitle className="text-base">{o.name}</CardTitle>
//                     <p className="text-[11px] text-muted-foreground">{o.industry} · since {o.createdAt}</p>
//                   </div>
//                 </div>
//                 <Badge variant="outline" className={subTone[o.subscription]}>{o.subscription}</Badge>
//               </div>
//             </CardHeader>
//             <CardContent className="space-y-3">
//               <div className="grid grid-cols-2 gap-2">
//                 <QuickLink to="/workers" search={{ org: o.id }} icon={Users} label="Workers" value={o.totalWorkers} />
//                 <QuickLink to="/sites" search={{ org: o.id }} icon={MapPin} label="Sites" value={o.activeSites} />
//                 <QuickLink to="/attendance" search={{ org: o.id }} icon={CalendarCheck} label="Attendance" value={`${o.attendancePct}%`} />
//                 <QuickLink to="/alerts" search={{ org: o.id }} icon={AlertTriangle} label="Alerts" value={o.alerts} />
//               </div>
//               <div className="flex gap-2 pt-1">
//                 <Button size="sm" variant="outline" className="flex-1" onClick={() => { setEditing(o); setOpen(true); }}><Pencil className="mr-1.5 h-3.5 w-3.5" />Edit</Button>
//                 <Button size="sm" variant="outline" className="flex-1" onClick={() => { organizationsStore.update(o.id, { subscription: o.subscription === "suspended" ? "active" : "suspended" }); toast.success("Status updated"); }}>
//                   <Pause className="mr-1.5 h-3.5 w-3.5" />{o.subscription === "suspended" ? "Activate" : "Suspend"}
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       <OrgDialog open={open} onOpenChange={setOpen} initial={editing} />
//     </PageShell>
//   );
// }

// function QuickLink({ to, search, icon: Icon, label, value }: { to: string; search: Record<string, string>; icon: typeof Users; label: string; value: string | number }) {
//   return (
//     <Link to={to as any} search={search as any} className="rounded-md border bg-card p-2.5 transition hover:bg-muted/60">
//       <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><Icon className="h-3 w-3" />{label}</div>
//       <p className="mt-0.5 text-sm font-semibold">{value}</p>
//     </Link>
//   );
// }

// function OrgDialog({ open, onOpenChange, initial }: { open: boolean; onOpenChange: (v: boolean) => void; initial: Organization | null }) {
//   const orgs = useCollection(organizationsStore);
//   const [v, setV] = useState<Partial<Organization>>(initial ?? {});
//   useMemo(() => { if (open) setV(initial ?? { name: "", industry: "Construction", subscription: "trial", totalWorkers: 0, activeSites: 0, attendancePct: 0, alerts: 0, country: "India" }); }, [open]); // eslint-disable-line

//   const submit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!v.name) return;
//     if (initial) { organizationsStore.update(initial.id, v); toast.success("Organization updated"); }
//     else {
//       const id = nextId("ORG", orgs);
//       organizationsStore.add({
//         id, name: v.name!, industry: v.industry ?? "Construction",
//         totalWorkers: v.totalWorkers ?? 0, activeSites: v.activeSites ?? 0,
//         attendancePct: 0, alerts: 0, subscription: v.subscription as Organization["subscription"] ?? "trial",
//         createdAt: new Date().toISOString().slice(0, 10),
//         email: v.email, phone: v.phone, address: v.address,
//         contactPerson: v.contactPerson, gstin: v.gstin, pan: v.pan, website: v.website, country: v.country,
//       });
//       toast.success("Organization created");
//     }
//     onOpenChange(false);
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader><DialogTitle>{initial ? "Edit organization" : "New organization"}</DialogTitle><DialogDescription>Tenant details on the Iravya platform.</DialogDescription></DialogHeader>
//         <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
//           <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Company name *</Label><Input value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} required /></div>
//           <div><Label className="mb-1.5 block text-xs">Industry</Label>
//             <Select value={v.industry} onValueChange={(x) => setV({ ...v, industry: x })}>
//               <SelectTrigger><SelectValue /></SelectTrigger>
//               <SelectContent>{["Construction", "Infrastructure", "Engineering", "Real Estate", "Manufacturing", "Logistics", "Mining", "Oil & Gas"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
//             </Select>
//           </div>
//           <div><Label className="mb-1.5 block text-xs">Subscription</Label>
//             <Select value={v.subscription} onValueChange={(x) => setV({ ...v, subscription: x as Organization["subscription"] })}>
//               <SelectTrigger><SelectValue /></SelectTrigger>
//               <SelectContent>{["active", "trial", "suspended"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
//             </Select>
//           </div>
//           <div><Label className="mb-1.5 block text-xs">Contact person *</Label><Input value={v.contactPerson ?? ""} onChange={(e) => setV({ ...v, contactPerson: e.target.value })} /></div>
//           <div><Label className="mb-1.5 block text-xs">Phone</Label><Input value={v.phone ?? ""} onChange={(e) => setV({ ...v, phone: e.target.value })} placeholder="+91 …" /></div>
//           <div><Label className="mb-1.5 block text-xs">Email *</Label><Input type="email" value={v.email ?? ""} onChange={(e) => setV({ ...v, email: e.target.value })} /></div>
//           <div><Label className="mb-1.5 block text-xs">Website</Label><Input value={v.website ?? ""} onChange={(e) => setV({ ...v, website: e.target.value })} placeholder="https://" /></div>
//           <div><Label className="mb-1.5 block text-xs">GSTIN *</Label><Input value={v.gstin ?? ""} onChange={(e) => setV({ ...v, gstin: e.target.value })} /></div>
//           <div><Label className="mb-1.5 block text-xs">PAN *</Label><Input value={v.pan ?? ""} onChange={(e) => setV({ ...v, pan: e.target.value })} /></div>
//           <div><Label className="mb-1.5 block text-xs">Country</Label><Input value={v.country ?? ""} onChange={(e) => setV({ ...v, country: e.target.value })} /></div>
//           <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Registered address *</Label><Textarea rows={2} value={v.address ?? ""} onChange={(e) => setV({ ...v, address: e.target.value })} /></div>
//           <DialogFooter className="sm:col-span-2">
//             <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
//             <Button type="submit" className="bg-maroon hover:bg-maroon-dark">{initial ? "Save" : "Create"}</Button>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// }



import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/data-table";
import {
  Plus, Pencil, Pause, Play, MoreHorizontal, Eye,
  Users, MapPin, CalendarCheck, AlertTriangle, Download,
} from "lucide-react";
import { toast } from "sonner";
import { useCollection, organizationsStore, nextId } from "@/lib/data-store";
import type { Organization } from "@/lib/mock-data";
import { authorizeRoute } from "@/lib/authorize";
import type { ColumnDef } from "@tanstack/react-table";

export const Route = createFileRoute("/organizations")({
  head: () => ({ meta: [{ title: "Organizations — Iravya" }] }),
  // beforeLoad: ({ context }) => {
  //   authorizeRoute(context, "/organizations");
  // },
  component: OrgsPage,
});

const subTone: Record<Organization["subscription"], string> = {
  active: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  trial: "bg-sky-500/15 text-sky-700 border-sky-500/30",
  suspended: "bg-rose-500/15 text-rose-700 border-rose-500/30",
};

function OrgsPage() {
  const orgs = useCollection(organizationsStore);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Organization | null>(null);

  const cols = useMemo<ColumnDef<Organization>[]>(() => [
    {
      accessorKey: "name",
      header: "Organization",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.id} · since {row.original.createdAt}
          </span>
        </div>
      ),
    },
    { accessorKey: "industry", header: "Industry" },
    { accessorKey: "country", header: "Country", cell: ({ row }) => row.original.country ?? "—" },
    {
      accessorKey: "contactPerson",
      header: "Contact",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span>{row.original.contactPerson ?? "—"}</span>
          <span className="text-xs text-muted-foreground">{row.original.email ?? row.original.phone ?? ""}</span>
        </div>
      ),
    },
    {
      accessorKey: "totalWorkers",
      header: "Workers",
      cell: ({ row }) => (
        <Link
          to="/workers"
          search={{ org: row.original.id }}
          className="text-sky-700 hover:underline"
        >
          {row.original.totalWorkers}
        </Link>
      ),
    },
    {
      accessorKey: "activeSites",
      header: "Sites",
      cell: ({ row }) => (
        <Link
          to="/sites"
          search={{ org: row.original.id }}
          className="text-amber-700 hover:underline"
        >
          {row.original.activeSites}
        </Link>
      ),
    },
    {
      accessorKey: "attendancePct",
      header: "Attendance",
      cell: ({ row }) => `${row.original.attendancePct}%`,
    },
    {
      accessorKey: "alerts",
      header: "Alerts",
      cell: ({ row }) => (
        <Badge className={row.original.alerts > 0 ? "bg-rose-500/15 text-rose-700" : "bg-emerald-500/15 text-emerald-700"}>
          {row.original.alerts}
        </Badge>
      ),
    },
    {
      accessorKey: "subscription",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant="outline" className={subTone[row.original.subscription]}>
          {row.original.subscription}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const o = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem asChild>
                <Link to="/workers" search={{ org: o.id }}>
                  <Users className="mr-2 h-4 w-4" /> View workers
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/sites" search={{ org: o.id }}>
                  <MapPin className="mr-2 h-4 w-4" /> View sites
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/attendance" search={{ org: o.id }}>
                  <CalendarCheck className="mr-2 h-4 w-4" /> View attendance
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/alerts" search={{ org: o.id }}>
                  <AlertTriangle className="mr-2 h-4 w-4" /> View alerts
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { setEditing(o); setOpen(true); }}>
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  organizationsStore.update(o.id, {
                    subscription: o.subscription === "suspended" ? "active" : "suspended",
                  });
                  toast.success("Status updated");
                }}
              >
                {o.subscription === "suspended" ? (
                  <><Play className="mr-2 h-4 w-4" /> Activate</>
                ) : (
                  <><Pause className="mr-2 h-4 w-4" /> Suspend</>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      meta: { className: "w-12 text-right" },
    },
  ], []);

  return (
    <PageShell
      title="Organizations"
      subtitle={`${orgs.length} tenants`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast.success("Export started")}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Button onClick={() => { setEditing(null); setOpen(true); }} className="bg-maroon hover:bg-maroon-dark">
            <Plus className="mr-2 h-4 w-4" /> New organization
          </Button>
        </div>
      }
    >
      <DataTable
        columns={cols}
        data={orgs}
        searchKey="name"
        searchPlaceholder="Search organizations…"
      />
      <OrgDialog open={open} onOpenChange={setOpen} initial={editing} />
    </PageShell>
  );
}

function OrgDialog({
  open, onOpenChange, initial,
}: { open: boolean; onOpenChange: (v: boolean) => void; initial: Organization | null }) {
  const orgs = useCollection(organizationsStore);
  const [v, setV] = useState<Partial<Organization>>(initial ?? {});
  useMemo(() => {
    if (open) setV(initial ?? {
      name: "", industry: "Construction", subscription: "trial",
      totalWorkers: 0, activeSites: 0, attendancePct: 0, alerts: 0, country: "India",
    });
  }, [open]); // eslint-disable-line

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.name) return;
    if (initial) {
      organizationsStore.update(initial.id, v);
      toast.success("Organization updated");
    } else {
      const id = nextId("ORG", orgs);
      organizationsStore.add({
        id, name: v.name!, industry: v.industry ?? "Construction",
        totalWorkers: v.totalWorkers ?? 0, activeSites: v.activeSites ?? 0,
        attendancePct: 0, alerts: 0,
        subscription: (v.subscription as Organization["subscription"]) ?? "trial",
        createdAt: new Date().toISOString().slice(0, 10),
        email: v.email, phone: v.phone, address: v.address,
        contactPerson: v.contactPerson, gstin: v.gstin, pan: v.pan,
        website: v.website, country: v.country,
      });
      toast.success("Organization created");
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Edit organization" : "New organization"}</DialogTitle>
          <DialogDescription>Tenant details on the Iravya platform.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs">Company name *</Label>
            <Input value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} required />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">Industry</Label>
            <Select value={v.industry} onValueChange={(x) => setV({ ...v, industry: x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Construction","Infrastructure","Engineering","Real Estate","Manufacturing","Logistics","Mining","Oil & Gas"]
                  .map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">Subscription</Label>
            <Select value={v.subscription} onValueChange={(x) => setV({ ...v, subscription: x as Organization["subscription"] })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["active","trial","suspended"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label className="mb-1.5 block text-xs">Contact person *</Label><Input value={v.contactPerson ?? ""} onChange={(e) => setV({ ...v, contactPerson: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Phone</Label><Input value={v.phone ?? ""} onChange={(e) => setV({ ...v, phone: e.target.value })} placeholder="+91 …" /></div>
          <div><Label className="mb-1.5 block text-xs">Email *</Label><Input type="email" value={v.email ?? ""} onChange={(e) => setV({ ...v, email: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Website</Label><Input value={v.website ?? ""} onChange={(e) => setV({ ...v, website: e.target.value })} placeholder="https://" /></div>
          <div><Label className="mb-1.5 block text-xs">GSTIN *</Label><Input value={v.gstin ?? ""} onChange={(e) => setV({ ...v, gstin: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">PAN *</Label><Input value={v.pan ?? ""} onChange={(e) => setV({ ...v, pan: e.target.value })} /></div>
          <div><Label className="mb-1.5 block text-xs">Country</Label><Input value={v.country ?? ""} onChange={(e) => setV({ ...v, country: e.target.value })} /></div>
          <div className="sm:col-span-2"><Label className="mb-1.5 block text-xs">Registered address *</Label><Textarea rows={2} value={v.address ?? ""} onChange={(e) => setV({ ...v, address: e.target.value })} /></div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-maroon hover:bg-maroon-dark">{initial ? "Save" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
