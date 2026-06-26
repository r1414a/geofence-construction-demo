import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MapPin,
  Search,
  Wifi,
  WifiOff,
  AlertTriangle,
  KeyRound,
} from "lucide-react";
import {
  useCollection,
  sitesStore,
  workersStore,
  organizationsStore,
} from "@/lib/data-store";
import {
  SUPERVISOR_ORG_ID,
  SUPERVISOR_SITE_ID,
  useRole,
  useUser,
} from "@/lib/auth";
import { attendance, organizations } from "@/lib/mock-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";

export const Route = createFileRoute("/live-tracking")({
  head: () => ({ meta: [{ title: "Live Tracking — Iravya" }] }),
  validateSearch: (
    s: Record<string, unknown>,
  ): { worker?: string; site?: string } => ({
    worker: typeof s.worker === "string" ? s.worker : undefined,
    site: typeof s.site === "string" ? s.site : undefined,
  }),
  component: LiveTracking,
});

// const TOKEN_KEY = "iravya.mapbox_token";
function distM(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const R = 6371000,
    toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat),
    dLng = toR(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function LiveTracking() {
  const sites = useCollection(sitesStore);
  const workers = useCollection(workersStore);
  const orgs = useCollection(organizationsStore);
  const search = Route.useSearch();

  const me = useUser();

  // Role-locked scope
  const lockedOrg =
    me?.role === "super_admin" ? null : (me?.orgId ?? SUPERVISOR_ORG_ID);
  const lockedSite =
    me?.role === "supervisor" ? (me?.siteId ?? SUPERVISOR_SITE_ID) : null;

  // const [token, setToken] = useState<string>(() =>
  //   typeof window !== "undefined" ? (localStorage.getItem(TOKEN_KEY) ?? "") : "",
  // );
  // const [tokenDraft, setTokenDraft] = useState(token);

  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;
  const [token] = useState(MAPBOX_TOKEN);

  const [orgFilter, setOrgFilter] = useState<string>(lockedOrg ?? "all");
  const [siteFilter, setSiteFilter] = useState<string>(lockedSite ?? "all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(
    search.worker ?? null,
  );

  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const effectiveOrg = lockedOrg ?? orgFilter;
  const effectiveSite = lockedSite ?? siteFilter;

  const visibleSites = useMemo(
    () =>
      sites.filter((s) => effectiveOrg === "all" || s.orgId === effectiveOrg),
    [effectiveOrg],
  );

  const visibleWorkers = useMemo(
    () =>
      workers.filter((w) => {
        if (effectiveOrg !== "all" && w.orgId !== effectiveOrg) return false;
        if (effectiveSite !== "all" && w.siteId !== effectiveSite) return false;
        return true;
      }),
    [effectiveOrg, effectiveSite],
  );

  const buckets = useMemo(() => {
    const inside: any[] = [],
      outside: any[] = [],
      late: any[] = [];
    for (const w of visibleWorkers) {
      const site = sites.find((s) => s.id === w.siteId);
      const att = attendance.find((a) => a.workerId === w.id);
      const inGeo =
        site && w.lastLocation
          ? distM(w.lastLocation, { lat: site.lat, lng: site.lng }) <=
            site.radius
          : false;
      (inGeo ? inside : outside).push(w);
      if (att?.status === "late") late.push(w);
    }
    return { all: visibleWorkers, inside, outside, late };
  }, [visibleWorkers]);

  const filtered = workers.filter(
    (w) =>
      (orgFilter === "all" || w.orgId === orgFilter) &&
      (siteFilter === "all" || w.siteId === siteFilter) &&
      (!query || w.name.toLowerCase().includes(query.toLowerCase())),
  );

  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;
    mapboxgl.accessToken = token;
    try {
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/light-v11",
        center: [77.5, 17.5],
        zoom: 4.2,
      });
      map.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
        "top-right",
      );
      mapRef.current = map;
    } catch (e) {
      console.error("Mapbox init failed", e);
    }
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [token]);

  // draw geofences + workers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handle = () => {
      // clear old markers via class
      // document.querySelectorAll(".iravya-marker").forEach((n) => n.remove());

      // geofence sources
      if (map.getLayer("geofences-fill")) map.removeLayer("geofences-fill");
      if (map.getLayer("geofences-line")) map.removeLayer("geofences-line");
      if (map.getSource("geofences")) map.removeSource("geofences");

      const features = sites
        .filter((s) => siteFilter === "all" || s.id === siteFilter)
        .filter((s) => orgFilter === "all" || s.orgId === orgFilter)
        .map((s) => ({
          type: "Feature" as const,
          properties: { name: s.name },
          geometry: circlePolygon([s.lng, s.lat], s.radius),
        }));
      map.addSource("geofences", {
        type: "geojson",
        data: { type: "FeatureCollection", features },
      });
      map.addLayer({
        id: "geofences-fill",
        type: "fill",
        source: "geofences",
        paint: { "fill-color": "#7c1d1d", "fill-opacity": 0.1 },
      });
      map.addLayer({
        id: "geofences-line",
        type: "line",
        source: "geofences",
        paint: {
          "line-color": "#7c1d1d",
          "line-width": 1.5,
          "line-dasharray": [2, 2],
        },
      });

      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      

      filtered.forEach((w) => {
        const el = document.createElement("div");
        el.className = "iravya-marker";

        const site = sites.find((s) => s.id === w.siteId);

        const inGeo =
          site &&
          distM(w.lastLocation, {
            lat: site.lat,
            lng: site.lng,
          }) <= site.radius;

        const color =
          w.deviceStatus === "offline"
            ? "#94a3b8"
            : w.deviceStatus === "suspicious"
              ? "#f59e0b"
              : inGeo
                ? "#10b981"
                : "#ef4444";

        el.style.cssText = `
    width:14px;
    height:14px;
    border-radius:50%;
    background:${color};
    border:2px solid white;
    box-shadow:0 0 0 2px ${color}40;
    cursor:pointer;
  `;

        el.onclick = () => setSelected(w.id);

        const marker = new mapboxgl.Marker(el).setLngLat([w.lastLocation.lng, w.lastLocation.lat]).addTo(map);
        markersRef.current.push(marker);
      });

      const focusWorker = search.worker
        ? workers.find((w) => w.id === search.worker)
        : null;
      if (focusWorker) {
        map.flyTo({
          center: [focusWorker.lastLocation.lng, focusWorker.lastLocation.lat],
          zoom: 16,
          duration: 900,
        });
      } else if (features.length) {
        const b = new mapboxgl.LngLatBounds();
        features.forEach((f) =>
          f.geometry.coordinates[0].forEach((c) =>
            b.extend(c as [number, number]),
          ),
        );
        if (!b.isEmpty())
          map.fitBounds(b, {
            padding: 60,
            maxZoom: search.site ? 16 : 13,
            duration: 800,
          });
      }
    };
    if (map.isStyleLoaded()) handle();
    else map.once("load", handle);
  }, [
    filtered,
    sites,
    siteFilter,
    orgFilter,
    token,
    search.worker,
    search.site,
    workers,
  ]);

  // const saveToken = () => {
  //   if (!tokenDraft.startsWith("pk.")) return;
  //   localStorage.setItem(TOKEN_KEY, tokenDraft);
  //   setToken(tokenDraft);
  // };

  return (
    <PageShell
      title="Live Tracking"
      subtitle="Real-time worker locations and geofences"
    >
      {/* {!token && (
        <Card className="mb-4 border-amber-500/40 bg-amber-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <KeyRound className="h-5 w-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold">
                Mapbox public token required
              </p>
              <p className="text-xs text-muted-foreground">
                Get yours at{" "}
                <a
                  className="underline"
                  href="https://account.mapbox.com/access-tokens/"
                  target="_blank"
                  rel="noreferrer"
                >
                  mapbox.com
                </a>{" "}
                (starts with <code>pk.</code>). Saved locally to your browser.
              </p>
            </div>
            <Input
              className="max-w-sm"
              placeholder="pk.eyJ1Ijoi…"
              value={tokenDraft}
              onChange={(e) => setTokenDraft(e.target.value)}
            />
            <Button
              onClick={saveToken}
              disabled={!tokenDraft.startsWith("pk.")}
            >
              Save
            </Button>
          </CardContent>
        </Card>
      )} */}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* <Select value={orgFilter} onValueChange={setOrgFilter}>
                <SelectTrigger className="h-9 w-44"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All organizations</SelectItem>{orgs.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={siteFilter} onValueChange={setSiteFilter}>
                <SelectTrigger className="h-9 w-44"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All sites</SelectItem>{sites.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
              </Select> */}
              {me?.role === "super_admin" && (
                <Select value={orgFilter} onValueChange={setOrgFilter}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Organization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All organizations</SelectItem>
                    {organizations.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {me?.role !== "supervisor" && (
                <Select value={siteFilter} onValueChange={setSiteFilter}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Site" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sites</SelectItem>
                    {visibleSites.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <div className="relative ml-auto">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search worker…"
                  className="h-9 w-56 pl-8"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div
              ref={containerRef}
              className="relative h-[560px] w-full bg-muted"
            >
              {!token && (
                <div className="absolute inset-0 grid place-items-center text-center text-sm text-muted-foreground">
                  <div className="space-y-2">
                    <MapPin className="mx-auto h-8 w-8 opacity-40" />
                    <p>Add your Mapbox token above to render the map.</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t px-4 py-2.5 text-xs">
              <div className="flex items-center gap-4">
                <Legend color="#10b981" label="Inside Geofence" />
                <Legend color="#ef4444" label="Outside Geofence" />
                <Legend color="#f59e0b" label="Suspicious Device" />
                <Legend color="#94a3b8" label="Offline Device" />
                <Legend color="#7c1d1d" label="Geofence" />
              </div>
              <span className="text-muted-foreground">
                {filtered.length} workers shown
              </span>
            </div>
          </CardContent>
        </Card>

        {/* <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Workers ({filtered.length})</CardTitle></CardHeader>
           <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="all">All ({buckets.all.length})</TabsTrigger>
            <TabsTrigger value="inside">Inside ({buckets.inside.length})</TabsTrigger>
            <TabsTrigger value="outside">Outside ({buckets.outside.length})</TabsTrigger>
            <TabsTrigger value="late">Late ({buckets.late.length})</TabsTrigger>
          </TabsList>
          {(["all","inside","outside","late"] as const).map(k => (
          <CardContent className="p-0">
            <ScrollArea className="h-[560px]">
              <div className="divide-y">
                {filtered.map((w) => {
                  const site = sites.find((s) => s.id === w.siteId);
                  const isSel = selected === w.id;
                  return (
                    <button key={w.id} onClick={() => { setSelected(w.id); mapRef.current?.flyTo({ center: [w.lastLocation.lng, w.lastLocation.lat], zoom: 15, duration: 800 }); }} className={`flex w-full items-start gap-3 p-3 text-left hover:bg-muted/50 ${isSel ? "bg-primary/5" : ""}`}>
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/10 text-primary text-xs">{w.avatar}</AvatarFallback></Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium">{w.name}</p>
                          {w.deviceStatus === "online" ? <Wifi className="h-3 w-3 text-emerald-500" /> : w.deviceStatus === "suspicious" ? <AlertTriangle className="h-3 w-3 text-rose-500" /> : <WifiOff className="h-3 w-3 text-slate-400" />}
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground">{site?.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">{w.attendanceStatus}</Badge>
                          <span className="text-[10px] text-muted-foreground">{w.lastSync}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                {!filtered.length && <p className="p-6 text-center text-sm text-muted-foreground">No workers match filters.</p>}
              </div>
            </ScrollArea>
          </CardContent>
          ))}
          </Tabs>
        </Card> */}

        <div className="rounded-lg border bg-card">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid grid-cols-4 w-full py-4 text-xs px-1">
              <TabsTrigger
                value="all"
                className="
      py-2 text-xs font-medium transition-all
      data-[state=active]:border-b
      data-[state=active]:border-maroon

    "
              >
                All ({buckets.all.length})
              </TabsTrigger>
              <TabsTrigger
                value="inside"
                className="
      py-2 text-xs font-medium transition-all
      data-[state=active]:border-b
      data-[state=active]:border-maroon

      
    "
              >
                Inside ({buckets.inside.length})
              </TabsTrigger>
              <TabsTrigger
                value="outside"
                className="
      py-2 text-xs font-medium transition-all
      data-[state=active]:border-b
      data-[state=active]:border-maroon

      
    "
              >
                Outside ({buckets.outside.length})
              </TabsTrigger>
              <TabsTrigger
                value="late"
                className="
      py-2 text-xs font-medium transition-all
      data-[state=active]:border-b
      data-[state=active]:border-maroon

      
    "
              >
                Late ({buckets.late.length})
              </TabsTrigger>
            </TabsList>
            {(["all", "inside", "outside", "late"] as const).map((k) => (
              <TabsContent key={k} value={k} className="p-0">
                <ScrollArea className="h-[560px]">
                  <ul className="divide-y">
                    {buckets[k].map((w: any) => {
                      const site = sites.find((s) => s.id === w.siteId);
                      return (
                        <li
                          key={w.id}
                          className="px-4 py-3 justify-between flex w-full items-start gap-3 p-3 text-left hover:bg-muted/50"
                        >
                          {/* <div>
                        <div className="font-medium">{w.name}</div>
                        <div className="text-xs text-muted-foreground">{w.id} · {w.trade ?? "—"}</div>
                      </div>
                      <span className="text-xs text-muted-foreground">{w.siteId}</span> */}
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {w.avatar}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-medium">
                                {w.name}
                              </p>
                              {w.deviceStatus === "online" ? (
                                <Wifi className="h-3 w-3 text-emerald-500" />
                              ) : w.deviceStatus === "suspicious" ? (
                                <AlertTriangle className="h-3 w-3 text-rose-500" />
                              ) : (
                                <WifiOff className="h-3 w-3 text-slate-400" />
                              )}
                            </div>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {site?.name}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px]">
                                {w.attendanceStatus}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground">
                                {w.lastSync}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                    {buckets[k].length === 0 && (
                      <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                        No workers
                      </li>
                    )}
                  </ul>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </PageShell>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}

// Generate a circle polygon (GeoJSON) for a geofence
function circlePolygon(
  center: [number, number],
  radiusMeters: number,
  points = 64,
) {
  const [lng, lat] = center;
  const coords: [number, number][] = [];
  const earth = 6378137;
  const dLat = (radiusMeters / earth) * (180 / Math.PI);
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * 2 * Math.PI;
    coords.push([lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)]);
  }
  return { type: "Polygon" as const, coordinates: [coords] };
}
