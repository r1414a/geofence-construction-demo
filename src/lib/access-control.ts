// src/lib/access-control.ts
//
// SINGLE SOURCE OF TRUTH for "which roles can access which route".
// Your cards array (for the launcher UI) should derive its `roles` from
// this map too, so the two never drift apart. See `getCardRoles()` below.

import type { Role } from "@/lib/store/feature/auth/authApi";

// Keys are route paths as they appear in your routes/ folder, e.g.
// routes/workers.tsx -> "/workers". Use the exact `to` path you navigate with.
export const ROUTE_ACCESS: Record<string, Role[]> = {
  "/workers":            ["super_admin", "org_admin", "supervisor"],
  "/organizations":      ["super_admin"],
  "/sites":              ["super_admin", "org_admin", "supervisor"], // supervisor sees scoped "My Site" version
  "/live-tracking":      ["super_admin", "org_admin", "supervisor"],
  "/attendance":         ["super_admin", "org_admin", "supervisor"],
  "/approvals":          ["supervisor"],
  "/alerts":             ["super_admin", "org_admin", "supervisor"],
  "/reports":            ["super_admin", "org_admin", "supervisor"],
  "/devices":            ["super_admin", "org_admin", "supervisor"],
};

// Routes that exist but have NO role restriction (any authenticated user).
// Leave ROUTE_ACCESS to only list routes that ARE restricted; anything not
// listed here and not in ROUTE_ACCESS is treated as "no restriction" by
// default in hasAccess() below — flip DEFAULT_DENY to true if you'd rather
// fail closed (recommended once your route list stabilizes).
const DEFAULT_DENY = false;

export function hasAccess(path: string, role: Role | null): boolean {
  if (!role) return false;
  const allowed = ROUTE_ACCESS[path];
  if (!allowed) return !DEFAULT_DENY;
  return allowed.includes(role);
}

// Helper so your launcher cards array can pull roles from the same map
// instead of hardcoding a second copy:
//   roles: getCardRoles("/organizations")
export function getCardRoles(path: string): Role[] {
  return ROUTE_ACCESS[path] ?? ["super_admin", "org_admin", "supervisor"];
}