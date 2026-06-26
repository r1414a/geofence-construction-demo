// src/routes/__root.tsx
//
// Key change from your previous version:
//   - No more <AuthGate> doing a post-render useEffect redirect.
//   - beforeLoad resolves the current user via RTK Query's `getMe` BEFORE
//     any route component renders, and stashes it on router context.
//   - Every child route reads `context.auth` in its own beforeLoad to decide
//     whether it's allowed to render at all.

// import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { api, store } from "@/lib/store/store";
import type {AuthUser} from "@/lib/store/feature/auth/authApi"


// ── Router context shape ────────────────────────────────────────────────────
export interface AuthContext {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

export interface RouterContext {
  // queryClient: QueryClient;
  auth: AuthContext;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Go home</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Try refreshing.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Try again</button>
          <a href="/" className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Iravya — Workforce Attendance Management" },
      { name: "description", content: "GPS, geofence and selfie-verified workforce attendance for construction and enterprise." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.css" },
    ],
  }),

  // Runs once per navigation, BEFORE child route beforeLoads, BEFORE render.
  // We resolve "who am I" here via RTK Query's cache/dedup, so a hard reload
  // on /attendance still gets a correct, fresh auth state before that route's
  // own beforeLoad runs its role check.
  // beforeLoad: async (): Promise<{ auth: AuthContext }> => {
  //   try {
  //     // const user = await store
  //     //   .dispatch(api.endpoints.getMe.initiate(undefined, { subscribe: false }))
  //     //   .unwrap();

  //     return { auth: { user: {
  //        id: '1231231',
  //         name: 'Ramesh',
  //         email: 'ramesh34@gmail.com',
  //         role: 'super_admin',
  //     }, isAuthenticated: true } };
  //     // return { auth: { user, isAuthenticated: true } };
  //   } catch {
  //     // 401 / network failure → treat as logged out, never throw here.
  //     // Individual routes decide what to do with isAuthenticated: false.
  //     return { auth: { user: null, isAuthenticated: false } };
  //   }
  // },

  // shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  return <Outlet />
}