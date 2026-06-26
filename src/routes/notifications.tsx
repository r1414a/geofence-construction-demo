import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Bell, CheckCheck, Archive, Search } from "lucide-react";
import { useCollection, notificationsStore } from "@/lib/data-store";
import { toast } from "sonner";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — Iravya" }] }),
  component: NotificationsPage,
});

const sevTone: Record<string, string> = {
  low: "bg-slate-500/10 text-slate-700",
  medium: "bg-amber-500/10 text-amber-700",
  high: "bg-orange-500/10 text-orange-700",
  critical: "bg-rose-500/10 text-rose-700",
};

function NotificationsPage() {
  const items = useCollection(notificationsStore);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  const filtered = items.filter((n) => (tab === "all" || n.type === tab) && (!q || n.title.toLowerCase().includes(q.toLowerCase()) || n.message.toLowerCase().includes(q.toLowerCase())));
  const unread = items.filter((n) => !n.read).length;

  return (
    <PageShell
      title="Notifications"
      subtitle={`${unread} unread`}
      actions={<Button size="sm" variant="outline" onClick={() => { items.forEach((n) => notificationsStore.update(n.id, { read: true })); toast.success("All marked read"); }}><CheckCheck className="mr-1.5 h-4 w-4" />Mark all read</Button>}
    >
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="site">Site</TabsTrigger>
                <TabsTrigger value="device">Device</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
                <TabsTrigger value="system">System</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative ml-auto"><Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search…" className="h-9 w-56 pl-8" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>

          <div className="divide-y rounded-lg border">
            {filtered.map((n) => (
              <div key={n.id} className={`flex items-start gap-3 p-4 ${!n.read ? "bg-primary/5" : ""}`}>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted"><Bell className="h-4 w-4 text-muted-foreground" /></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{n.title}</p>
                    <Badge variant="outline" className={sevTone[n.severity]}>{n.severity}</Badge>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{n.timestamp}</p>
                </div>
                <div className="flex gap-1">
                  {!n.read && <Button size="sm" variant="ghost" onClick={() => notificationsStore.update(n.id, { read: true })}><CheckCheck className="h-3.5 w-3.5" /></Button>}
                  <Button size="sm" variant="ghost" onClick={() => { notificationsStore.remove(n.id); toast.success("Archived"); }}><Archive className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
            {!filtered.length && <p className="p-10 text-center text-sm text-muted-foreground">No notifications.</p>}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
