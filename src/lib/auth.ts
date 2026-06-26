// Client-side auth + dummy user store (demo only, no backend)
import { useEffect, useState } from "react";

export type Role = "super_admin" | "org_admin" | "supervisor";

export type DummyUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  avatar: string;
  orgId?: string;
  siteId?: string;
};

// The site/org a supervisor is assigned to (demo fixed mapping).
export const SUPERVISOR_SITE_ID = "SITE-2003";
export const SUPERVISOR_ORG_ID = "ORG-1002";

// ----- Dummy user store -----
export const dummyUsers: DummyUser[] = [
  {
    id: "USR-001",
    name: "Super Admin",
    email: "super_admin@iravya.com",
    password: "Rupesh@123",
    role: "super_admin",
    avatar: "RK",
  },
  {
    id: "USR-002",
    name: "Skyline Admin",
    email: "admin@skyline.co",
    password: "Pass@12345",
    role: "org_admin",
    avatar: "SA",
    orgId: SUPERVISOR_ORG_ID,
  },
  {
    id: "USR-003",
    name: "Site Supervisor",
    email: "supervisor@skyline.co",
    password: "Site@12345",
    role: "supervisor",
    avatar: "SS",
    orgId: SUPERVISOR_ORG_ID,
    siteId: SUPERVISOR_SITE_ID,
  },
];

const USER_KEY = "iravya.user";

export type SessionUser = Omit<DummyUser, "password">;

export function getUser(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(USER_KEY);
    return v ? (JSON.parse(v) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function getRole(): Role | null {
  return getUser()?.role ?? null;
}

export function signIn(email: string, password: string): SessionUser | null {
  const found = dummyUsers.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
  );
  if (!found) return null;
  const { password: _pw, ...session } = found;
  if (typeof window !== "undefined") {
    localStorage.setItem(USER_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("iravya:auth"));
  }
  return session;
}

export function signOut() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("iravya:auth"));
}

// Back-compat for any callers using setRole(null) to logout, or setRole(role) for quick role switch.
export function setRole(r: Role | null) {
  if (typeof window === "undefined") return;
  if (!r) return signOut();
  const u = dummyUsers.find((x) => x.role === r);
  if (!u) return;
  const { password: _pw, ...session } = u;
  localStorage.setItem(USER_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("iravya:auth"));
}

function useAuthState<T>(read: () => T): T {
  // Always start with the SSR-safe value to avoid hydration mismatch,
  // then hydrate from localStorage after mount.
  const [val, setVal] = useState<T>(() => (typeof window === "undefined" ? read() : read()));
  useEffect(() => {
    setVal(read());
    const sync = () => setVal(read());
    window.addEventListener("iravya:auth", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("iravya:auth", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return val;
}

export function useUser(): SessionUser | null {
  return useAuthState(getUser);
}

export function useRole(): Role | null {
  return useAuthState(getRole);
}

export const roleLabel: Record<Role, string> = {
  super_admin: "Super Admin",
  org_admin: "Organization Admin",
  supervisor: "Site Supervisor",
};
