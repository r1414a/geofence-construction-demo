// Mock data for the Workforce Attendance SaaS dashboard
// Domain: GPS + Geofence + Selfie-based attendance for construction & enterprise

export type AttendanceStatus = "present" | "absent" | "late" | "halfday";
export type DeviceStatus = "online" | "offline" | "suspicious";
export type WorkerStatus = "active" | "suspended";
export type AlertSeverity = "low" | "medium" | "high" | "critical";
export const AlertType = {
  EXIT_ALERT: "EXIT_ALERT",
  LATE_MARK: "LATE_MARK",
  GPS_OFF: "GPS_OFF",
  FAKE_LOCATION: "FAKE_LOCATION",
  IMPOSSIBLE_TRAVEL: "IMPOSSIBLE_TRAVEL",
  VPN_DETECTION: "VPN_DETECTION",
  ALTERED_MOBILE_DEVICE: "ALTERED_MOBILE_DEVICE",
  GEOFENCE_EXIT: "GEOFENCE_EXIT",
  GEOFENCE_BREACH: "GEOFENCE_BREACH",
  ATTENDANCE_ANOMALY: "ATTENDANCE_ANOMALY",
} as const;
export type AlertType = (typeof AlertType)[keyof typeof AlertType];
export type AlertStatus = "open" | "acknowledged" | "resolved";

export type Organization = {
  id: string;
  name: string;
  industry: string;
  totalWorkers: number;
  activeSites: number;
  attendancePct: number;
  alerts: number;
  subscription: "active" | "trial" | "suspended";
  createdAt: string;
  // Extended (real-world) fields
  email?: string;
  phone?: string;
  address?: string;
  contactPerson?: string;
  gstin?: string;
  pan?: string;
  website?: string;
  country?: string;
};

export type Site = {
  id: string;
  orgId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  radius: number; // meters
  workersAssigned: number;
  activeWorkers: number;
  attendancePct: number;
  status: "active" | "inactive";
  // Extended fields
  siteCode?: string;
  siteType?: "construction" | "office" | "warehouse" | "factory" | "other";
  city?: string;
  state?: string;
  pincode?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string; // shift window
  managerName?: string;
  managerPhone?: string;
  supervisorId?: string; // worker id (designation Supervisor)
  contactPhone?: string;
};

export type Worker = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  orgId: string;
  siteId: string;
  designation: string;
  avatar: string;
  attendanceStatus: AttendanceStatus;
  deviceStatus: DeviceStatus;
  status: WorkerStatus;
  lastLocation: { lat: number; lng: number; address: string };
  lastSync: string;
  checkIn: string;
  checkOut: string;
  // Extended fields
  employeeCode?: string;
  dob?: string;
  gender?: "male" | "female" | "other";
  joiningDate?: string;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  idProofType?: "Aadhaar" | "PAN" | "Driving License" | "Passport" | "Voter ID";
  idProofNumber?: string;
};

export type Device = {
  id: string;
  workerId: string;
  model: string;
  deviceId: string;
  os: string;
  lastSync: string;
  status: DeviceStatus;
  rebindRequests: number;
};

export type AttendanceRecord = {
  id: string;
  workerId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hours: number;
  status: AttendanceStatus;
  verification: "verified" | "failed" | "pending";
  siteId: string;
};

export type Alert = {
  id: string;
  type: AlertType;
  workerId: string;
  siteId: string;
  severity: AlertSeverity;
  timestamp: string;
  status: AlertStatus;
  message: string;
};

export type Activity = {
  id: string;
  type: string;
  user: string;
  timestamp: string;
  message: string;
  tone: "emerald" | "rose" | "amber" | "sky" | "violet";
};

export type AuditLog = {
  id: string;
  user: string;
  action: string;
  module: string;
  date: string;
  ip: string;
  device: string;
};

export type Notification = {
  id: string;
  type: "attendance" | "site" | "device" | "security" | "system";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: AlertSeverity;
};

/* ----- Organizations ----- */
export const organizations: Organization[] = [
  {
    id: "ORG-1001",
    name: "Skyline Constructions",
    industry: "Construction",
    totalWorkers: 248,
    activeSites: 6,
    attendancePct: 92,
    alerts: 4,
    subscription: "active",
    createdAt: "2024-02-10",
  },
  {
    id: "ORG-1002",
    name: "Apex Infra Pvt Ltd",
    industry: "Infrastructure",
    totalWorkers: 412,
    activeSites: 11,
    attendancePct: 87,
    alerts: 9,
    subscription: "active",
    createdAt: "2023-11-21",
  },
  {
    id: "ORG-1003",
    name: "Greenfield Builders",
    industry: "Construction",
    totalWorkers: 96,
    activeSites: 3,
    attendancePct: 95,
    alerts: 1,
    subscription: "trial",
    createdAt: "2025-08-15",
  },
  {
    id: "ORG-1004",
    name: "MetroWorks Engineering",
    industry: "Engineering",
    totalWorkers: 154,
    activeSites: 4,
    attendancePct: 89,
    alerts: 3,
    subscription: "active",
    createdAt: "2024-05-30",
  },
  {
    id: "ORG-1005",
    name: "Coastal Developers",
    industry: "Real Estate",
    totalWorkers: 72,
    activeSites: 2,
    attendancePct: 78,
    alerts: 6,
    subscription: "suspended",
    createdAt: "2024-09-02",
  },
];

/* ----- Sites (real coords across India for Mapbox) ----- */
export const sites: Site[] = [
  {
    id: "SITE-2001",
    orgId: "ORG-1001",
    name: "Whitefield Tower A",
    address: "Whitefield, Bangalore",
    lat: 12.9698,
    lng: 77.75,
    radius: 150,
    workersAssigned: 64,
    activeWorkers: 58,
    attendancePct: 91,
    status: "active",
  },
  {
    id: "SITE-2002",
    orgId: "ORG-1001",
    name: "Electronic City Phase 2",
    address: "Electronic City, Bangalore",
    lat: 12.8452,
    lng: 77.6602,
    radius: 200,
    workersAssigned: 48,
    activeWorkers: 41,
    attendancePct: 85,
    status: "active",
  },
  {
    id: "SITE-2003",
    orgId: "ORG-1002",
    name: "BKC Metro Hub",
    address: "Bandra Kurla Complex, Mumbai",
    lat: 19.066,
    lng: 72.8689,
    radius: 180,
    workersAssigned: 92,
    activeWorkers: 81,
    attendancePct: 88,
    status: "active",
  },
  {
    id: "SITE-2004",
    orgId: "ORG-1002",
    name: "Powai Lakeside Project",
    address: "Powai, Mumbai",
    lat: 19.1197,
    lng: 72.9089,
    radius: 220,
    workersAssigned: 76,
    activeWorkers: 70,
    attendancePct: 92,
    status: "active",
  },
  {
    id: "SITE-2005",
    orgId: "ORG-1003",
    name: "Cyber City Block 9",
    address: "DLF Cyber City, Gurugram",
    lat: 28.4949,
    lng: 77.089,
    radius: 160,
    workersAssigned: 38,
    activeWorkers: 35,
    attendancePct: 92,
    status: "active",
  },
  {
    id: "SITE-2006",
    orgId: "ORG-1004",
    name: "Hitech City Annex",
    address: "Hitech City, Hyderabad",
    lat: 17.4504,
    lng: 78.3808,
    radius: 175,
    workersAssigned: 52,
    activeWorkers: 47,
    attendancePct: 90,
    status: "active",
  },
  {
    id: "SITE-2007",
    orgId: "ORG-1005",
    name: "Marine Drive Project",
    address: "Marine Drive, Mumbai",
    lat: 18.943,
    lng: 72.8237,
    radius: 140,
    workersAssigned: 28,
    activeWorkers: 19,
    attendancePct: 67,
    status: "inactive",
  },
];

/* ----- Workers ----- */
const first = [
  "Aarav",
  "Priya",
  "Rohan",
  "Neha",
  "Kabir",
  "Isha",
  "Vikram",
  "Sneha",
  "Arjun",
  "Diya",
  "Ritvik",
  "Anaya",
  "Yash",
  "Meera",
  "Karan",
  "Tara",
  "Devansh",
  "Avni",
  "Aditya",
  "Riya",
  "Aman",
  "Pooja",
  "Rajesh",
  "Sunita",
];
const last = [
  "Mehta",
  "Shah",
  "Kapoor",
  "Verma",
  "Khan",
  "Patel",
  "Reddy",
  "Iyer",
  "Nair",
  "Singh",
  "Bose",
  "Chopra",
  "Gupta",
  "Joshi",
  "Malhotra",
  "Sharma",
  "Yadav",
  "Pillai",
];
const depts = [
  "Civil",
  "Electrical",
  "Plumbing",
  "Carpentry",
  "Welding",
  "Operations",
  "Safety",
  "Supervision",
];
const designations = [
  "Worker",
  "Worker",
  "Worker",
  "Supervisor",
  "Site Engineer",
  "Foreman",
  "Worker",
];
const aStatus: AttendanceStatus[] = [
  "present",
  "present",
  "present",
  "present",
  "late",
  "present",
  "absent",
  "halfday",
  "present",
  "present",
];

function pick<T>(arr: T[], i: number) {
  return arr[i % arr.length];
}

function randomPointAroundSite(lat: number, lng: number, radiusMeters: number, inside = true) {
  const earthRadius = 6378137;

  // 80% of radius if inside
  const maxRadius = inside ? radiusMeters * 0.8 : radiusMeters * (1.2 + Math.random());

  const distance = inside
    ? Math.random() * radiusMeters * 0.8
    : radiusMeters * 1.3 + Math.random() * radiusMeters * 0.7;
  const angle = Math.random() * Math.PI * 2;

  const dx = distance * Math.cos(angle);
  const dy = distance * Math.sin(angle);

  const newLat = lat + (dy / earthRadius) * (180 / Math.PI);

  const newLng = lng + ((dx / earthRadius) * (180 / Math.PI)) / Math.cos((lat * Math.PI) / 180);

  return {
    lat: newLat,
    lng: newLng,
  };
}

export const workers: Worker[] = Array.from({ length: 60 }, (_, i) => {
  const f = pick(first, i * 3);
  const l = pick(last, i * 5);
  const site = pick(sites, i);
  const status = pick(aStatus, i);
  // const jitter = (n: number) => n + ((i % 7) - 1) * 0.0008;
  const shouldBeOutside =
    status === "absent" ||
    (["SITE-2003", "SITE-2005", "SITE-2006"].includes(site.id) && i % 3 === 0) ||
    i % 15 === 0;

  const location = randomPointAroundSite(site.lat, site.lng, site.radius, !shouldBeOutside);
  return {
    id: `EMP-${(2000 + i).toString()}`,
    name: `${f} ${l}`,
    email: `${f.toLowerCase()}.${l.toLowerCase()}@${pick(["skyline", "apex", "greenfield"], i)}.co`,
    phone: `+91 9${(800000000 + i * 12345).toString().slice(0, 9)}`,
    department: pick(depts, i),
    orgId: site.orgId,
    siteId: site.id,
    designation: pick(designations, i),
    avatar: `${f[0]}${l[0]}`,
    attendanceStatus: status,
    deviceStatus: i % 11 === 0 ? "suspicious" : i % 7 === 0 ? "offline" : "online",
    status: i % 23 === 0 ? "suspended" : "active",
    // lastLocation: { lat: jitter(site.lat), lng: jitter(site.lng), address: site.address },
    lastLocation: {
      lat: location.lat,
      lng: location.lng,
      address: site.address,
    },
    lastSync: `${(i % 9) + 1}m ago`,
    checkIn:
      status === "absent"
        ? "—"
        : `0${7 + (i % 3)}:${((15 + i * 3) % 60).toString().padStart(2, "0")} AM`,
    checkOut:
      status === "absent" || status === "halfday"
        ? "—"
        : `0${5 + (i % 2)}:${((10 + i * 7) % 60).toString().padStart(2, "0")} PM`,
  };
});

/* ----- Devices ----- */
const models = [
  "Samsung Galaxy A54",
  "Redmi Note 12",
  "OnePlus Nord CE",
  "iPhone 13",
  "Realme Narzo 60",
  "Vivo Y36",
  "Motorola G54",
];
const osList = ["Android 14", "Android 13", "iOS 17.4", "Android 12", "iOS 16.5"];

export const devices: Device[] = workers.map((w, i) => ({
  id: `DEV-${(3000 + i).toString()}`,
  workerId: w.id,
  model: pick(models, i),
  deviceId: `AND${(100000 + i * 7).toString(16).toUpperCase()}`,
  os: pick(osList, i),
  lastSync: w.lastSync,
  status: w.deviceStatus,
  rebindRequests: i % 17 === 0 ? 1 : 0,
}));

/* ----- Attendance Records (last 7 days) ----- */
const dayOffset = (d: number) => {
  const x = new Date();
  x.setDate(x.getDate() - d);
  return x.toISOString().slice(0, 10);
};
export const attendance: AttendanceRecord[] = workers.flatMap((w, i) =>
  Array.from({ length: 7 }, (_, d) => {
    const s = pick(aStatus, i + d);
    return {
      id: `ATT-${(4000 + i * 10 + d).toString()}`,
      workerId: w.id,
      date: dayOffset(d),
      checkIn:
        s === "absent" ? "—" : `0${7 + (i % 3)}:${((15 + d * 3) % 60).toString().padStart(2, "0")}`,
      checkOut:
        s === "absent" || s === "halfday"
          ? "—"
          : `1${7 + (d % 2)}:${((10 + d * 7) % 60).toString().padStart(2, "0")}`,
      hours: s === "absent" ? 0 : s === "halfday" ? 4 : 8 + (i % 3),
      status: s,
      verification: i % 13 === 0 ? "failed" : i % 9 === 0 ? "pending" : "verified",
      siteId: w.siteId,
    };
  }),
);

/* ----- Alerts ----- */
const alertTypes: { type: AlertType; severity: AlertSeverity; tmpl: string }[] = [
  { type: AlertType.GEOFENCE_EXIT, severity: "high", tmpl: "exited geofence at" },
  { type: AlertType.GEOFENCE_BREACH, severity: "high", tmpl: "breached geofence boundary at" },
  { type: AlertType.EXIT_ALERT, severity: "medium", tmpl: "left site early at" },
  { type: AlertType.LATE_MARK, severity: "low", tmpl: "marked late at" },
  { type: AlertType.GPS_OFF, severity: "medium", tmpl: "turned GPS off at" },
  { type: AlertType.FAKE_LOCATION, severity: "critical", tmpl: "fake location detected at" },
  {
    type: AlertType.IMPOSSIBLE_TRAVEL,
    severity: "high",
    tmpl: "impossible travel pattern detected at",
  },
  { type: AlertType.VPN_DETECTION, severity: "high", tmpl: "VPN/proxy detected at" },
  {
    type: AlertType.ALTERED_MOBILE_DEVICE,
    severity: "critical",
    tmpl: "altered mobile device detected at",
  },
  {
    type: AlertType.ATTENDANCE_ANOMALY,
    severity: "medium",
    tmpl: "attendance anomaly recorded at",
  },
];

export const alerts: Alert[] = Array.from({ length: 22 }, (_, i) => {
  const a = pick(alertTypes, i);
  const w = pick(workers, i * 3);
  const site = sites.find((s) => s.id === w.siteId)!;
  const statuses: AlertStatus[] = ["open", "open", "acknowledged", "resolved"];
  return {
    id: `ALR-${(5000 + i).toString()}`,
    type: a.type,
    workerId: w.id,
    siteId: w.siteId,
    severity: a.severity,
    timestamp: `${(i % 12) + 1}h ago`,
    status: pick(statuses, i),
    message: `${w.name} ${a.tmpl} ${site.name}`,
  };
});

/* ----- Live activity feed ----- */
export const activities: Activity[] = [
  {
    id: "AC-1",
    type: "check_in",
    user: workers[0].name,
    timestamp: "Just now",
    message: `${workers[0].name} checked in at ${sites[0].name}`,
    tone: "emerald",
  },
  {
    id: "AC-2",
    type: "geofence",
    user: workers[5].name,
    timestamp: "1m ago",
    message: `Geofence violation by ${workers[5].name}`,
    tone: "rose",
  },
  {
    id: "AC-3",
    type: "check_out",
    user: workers[2].name,
    timestamp: "3m ago",
    message: `${workers[2].name} checked out from ${sites[1].name}`,
    tone: "sky",
  },
  {
    id: "AC-4",
    type: "new_worker",
    user: "Admin",
    timestamp: "12m ago",
    message: `New worker registered — ${workers[10].name}`,
    tone: "violet",
  },
  {
    id: "AC-5",
    type: "device_change",
    user: workers[7].name,
    timestamp: "18m ago",
    message: `Device change attempt by ${workers[7].name}`,
    tone: "amber",
  },
  {
    id: "AC-6",
    type: "sos",
    user: workers[3].name,
    timestamp: "24m ago",
    message: `SOS raised by ${workers[3].name}`,
    tone: "rose",
  },
  {
    id: "AC-7",
    type: "attendance_edit",
    user: "Org Admin",
    timestamp: "31m ago",
    message: `Attendance edited for ${workers[8].name}`,
    tone: "amber",
  },
  {
    id: "AC-8",
    type: "site_created",
    user: "Super Admin",
    timestamp: "1h ago",
    message: `New site created — ${sites[5].name}`,
    tone: "sky",
  },
  {
    id: "AC-9",
    type: "check_in",
    user: workers[12].name,
    timestamp: "1h ago",
    message: `${workers[12].name} checked in at ${sites[2].name}`,
    tone: "emerald",
  },
  {
    id: "AC-10",
    type: "check_in",
    user: workers[15].name,
    timestamp: "2h ago",
    message: `${workers[15].name} checked in at ${sites[3].name}`,
    tone: "emerald",
  },
];

/* ----- Audit Logs ----- */
export const auditLogs: AuditLog[] = Array.from({ length: 18 }, (_, i) => ({
  id: `LOG-${(6000 + i).toString()}`,
  user: pick(["Super Admin", "Rajesh Kumar (Org Admin)", "Priya Shah (Org Admin)"], i),
  action: pick(
    [
      "Updated worker",
      "Created site",
      "Suspended worker",
      "Approved device rebind",
      "Exported report",
      "Edited attendance",
      "Resolved alert",
    ],
    i,
  ),
  module: pick(["Workers", "Sites", "Devices", "Attendance", "Reports", "Alerts"], i),
  date: `2026-06-${(13 - (i % 10)).toString().padStart(2, "0")} ${(8 + (i % 10)).toString().padStart(2, "0")}:${((i * 11) % 60).toString().padStart(2, "0")}`,
  ip: `103.21.${50 + i}.${100 + i * 2}`,
  device: pick(["Chrome on macOS", "Safari on iOS", "Firefox on Windows", "Edge on Windows"], i),
}));

/* ----- Notifications ----- */
export const notifications: Notification[] = [
  {
    id: "N1",
    type: "security",
    title: "Critical alert",
    message: "Mock location detected on EMP-2005",
    timestamp: "2m ago",
    read: false,
    severity: "critical",
  },
  {
    id: "N2",
    type: "attendance",
    title: "Low attendance",
    message: "BKC Metro Hub fell below 80% today",
    timestamp: "20m ago",
    read: false,
    severity: "high",
  },
  {
    id: "N3",
    type: "device",
    title: "Device offline",
    message: "12 devices offline across Apex Infra",
    timestamp: "45m ago",
    read: false,
    severity: "medium",
  },
  {
    id: "N4",
    type: "site",
    title: "Site created",
    message: "Hitech City Annex was added",
    timestamp: "2h ago",
    read: true,
    severity: "low",
  },
  {
    id: "N5",
    type: "system",
    title: "Weekly report ready",
    message: "Your attendance summary is ready to export",
    timestamp: "1d ago",
    read: true,
    severity: "low",
  },
];

/* ----- KPIs (computed) ----- */
export const kpis = {
  totalWorkers: workers.length,
  activeToday: workers.filter((w) => w.status === "active" && w.attendanceStatus !== "absent")
    .length,
  present: workers.filter((w) => w.attendanceStatus === "present").length,
  absent: workers.filter((w) => w.attendanceStatus === "absent").length,
  late: workers.filter((w) => w.attendanceStatus === "late").length,
  halfday: workers.filter((w) => w.attendanceStatus === "halfday").length,
  activeSites: sites.filter((s) => s.status === "active").length,
  compliance: Math.round(
    (workers.filter((w) => w.attendanceStatus === "present").length / workers.length) * 100,
  ),
  pendingAlerts: alerts.filter((a) => a.status === "open").length,
  offlineDevices: devices.filter((d) => d.status === "offline").length,
  suspiciousDevices: devices.filter((d) => d.status === "suspicious").length,
  geofenceViolations: alerts.filter(
    (a) => a.type === AlertType.GEOFENCE_EXIT || a.type === AlertType.GEOFENCE_BREACH,
  ).length,
};

/* ----- Charts ----- */
export const attendanceTrend = Array.from({ length: 7 }, (_, i) => ({
  day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
  present: 180 + ((i * 13) % 40),
  absent: 20 + ((i * 7) % 20),
  late: 8 + ((i * 5) % 12),
}));

export const workforceGrowth = Array.from({ length: 12 }, (_, i) => ({
  month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
  workers: 120 + i * 18 + ((i * 7) % 20),
}));

export const overtimeAnalysis = Array.from({ length: 7 }, (_, i) => ({
  day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
  hours: 12 + ((i * 11) % 18),
}));

export const sitePerformance = sites.slice(0, 6).map((s) => ({
  name: s.name.split(" ").slice(0, 2).join(" "),
  attendance: s.attendancePct,
  productivity: 70 + ((s.attendancePct + s.workersAssigned) % 25),
}));
