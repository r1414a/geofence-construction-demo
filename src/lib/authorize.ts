// src/lib/auth/authorize.ts

import { redirect } from "@tanstack/react-router";
import type { RouterContext } from "@/routes/__root";
import { ROUTE_PERMISSIONS } from "./permissions";


export function authorizeRoute(
  context: RouterContext,
  path: keyof typeof ROUTE_PERMISSIONS
) {
  const user = context.auth.user;

  if (!user) {
    throw redirect({ to: "/" });
  }

  const allowedRoles = ROUTE_PERMISSIONS[path];

  if (!allowedRoles.includes(user.role)) {
    throw redirect({
      to: "/home",
    });
  }
}