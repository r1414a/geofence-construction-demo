// src/lib/auth/permissions.ts

import type { Role } from "@/lib/store/feature/auth/authApi";

export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
  "/workers": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],

  "/organizations": [
    "super_admin",
  ],

  "/sites": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],

  "/live-tracking": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],

  "/attendance": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],

  "/approvals": [
    "supervisor",
  ],

  "/alerts": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],

  "/reports": [
    "super_admin",
    "org_admin",
    "supervisor",
  ],
};