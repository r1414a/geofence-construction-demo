import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Iravya" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [company, setCompany] = useState({ name: "Skyline Constructions", email: "ops@skyline.co", phone: "+91 9876543210", address: "Whitefield, Bangalore, India" });
  const [rules, setRules] = useState({ workHours: 8, graceMins: 15, overtimeAfter: 9, halfDayBefore: 4 });
  const [notif, setNotif] = useState({ emailAlerts: true, smsAlerts: false, pushAlerts: true, dailyDigest: true });

  return (
    <PageShell title="Settings" subtitle="Organization, attendance rules and notifications">
      <Tabs defaultValue="company">
        <TabsList>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="attendance">Attendance rules</TabsTrigger>
          <TabsTrigger value="geofence">Geofence</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="mt-4">
          <Card><CardHeader><CardTitle className="text-sm">Company details</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name"><Input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} /></Field>
            <Field label="Email"><Input value={company.email} onChange={(e) => setCompany({ ...company, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={company.phone} onChange={(e) => setCompany({ ...company, phone: e.target.value })} /></Field>
            <Field label="Address" className="sm:col-span-2"><Input value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} /></Field>
            <div className="sm:col-span-2 bg-maroon hover:bg-maroon-dark"><Button onClick={() => toast.success("Saved")}>Save changes</Button></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="attendance" className="mt-4">
          <Card><CardHeader><CardTitle className="text-sm">Attendance & overtime rules</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Working hours / day"><Input type="number" value={rules.workHours} onChange={(e) => setRules({ ...rules, workHours: Number(e.target.value) })} /></Field>
            <Field label="Grace period (mins)"><Input type="number" value={rules.graceMins} onChange={(e) => setRules({ ...rules, graceMins: Number(e.target.value) })} /></Field>
            <Field label="Overtime after (hours)"><Input type="number" value={rules.overtimeAfter} onChange={(e) => setRules({ ...rules, overtimeAfter: Number(e.target.value) })} /></Field>
            <Field label="Half-day below (hours)"><Input type="number" value={rules.halfDayBefore} onChange={(e) => setRules({ ...rules, halfDayBefore: Number(e.target.value) })} /></Field>
            <div className="sm:col-span-2"><Button onClick={() => toast.success("Rules saved")}>Save rules</Button></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="geofence" className="mt-4">
          <Card><CardHeader><CardTitle className="text-sm">Geofence defaults</CardTitle></CardHeader><CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Per-site geofence radius is configured in the Sites module. These defaults apply to newly created sites.</p>
            <Field label="Default radius (meters)"><Input type="number" defaultValue={150} /></Field>
            <Field label="Selfie required at check-in">
              <div className="flex items-center gap-2"><Switch defaultChecked /><span>Selfie + face verification on each check-in/out</span></div>
            </Field>
            <Field label="Block mock-location"><div className="flex items-center gap-2"><Switch defaultChecked /><span>Reject attendance from spoofed coordinates</span></div></Field>
            <Button onClick={() => toast.success("Saved")}>Save geofence settings</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card><CardHeader><CardTitle className="text-sm">Notification preferences</CardTitle></CardHeader><CardContent className="space-y-3">
            {Object.entries(notif).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-md border p-3">
                <div><p className="text-sm font-medium capitalize">{k.replace(/([A-Z])/g, " $1")}</p><p className="text-xs text-muted-foreground">{k.includes("Alert") ? "Receive realtime alerts" : "Get scheduled summary"}</p></div>
                <Switch checked={v} onCheckedChange={(c) => setNotif({ ...notif, [k]: c })} />
              </div>
            ))}
            <Button onClick={() => toast.success("Preferences saved")}>Save</Button>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <div className={className}><Label className="mb-1.5 block text-xs">{label}</Label>{children}</div>;
}
