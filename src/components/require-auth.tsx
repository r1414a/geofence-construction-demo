import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { getUser, type Role } from "@/lib/auth";

type Props = {
  children: ReactNode;
  roles?: Role[];
};

/**
 * Client-side route guard backed by the dummy auth store.
 * Redirects unauthenticated users to "/" and unauthorized roles to "/home".
 */
export function RequireAuth({ children, roles }: Props) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      navigate({ to: "/", replace: true });
      return;
    }
    if (roles && !roles.includes(u.role)) {
      navigate({ to: "/home", replace: true });
      return;
    }
    setReady(true);
  }, [navigate, roles]);

  if (!ready) return null;
  return <>{children}</>;
}
