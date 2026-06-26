import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRole, setRole, roleLabel } from "@/lib/auth";


export function PageShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const role = useRole();
  const navigate = useNavigate();

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="text-center">
          <p className="text-muted-foreground">Please sign in to continue.</p>
          <Link to="/" className="mt-4 inline-block text-primary underline">Go to sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-8">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/home">
            <ArrowLeft className="mr-1.5 h-4 w-4" /> Home
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="truncate text-base font-semibold leading-tight">{title}</h1>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <Badge variant="outline" className="hidden sm:inline-flex">{roleLabel[role]}</Badge>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-maroon text-white text-xs">{role === "super_admin" ? "SA" : "OA"}</AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => { setRole(null); navigate({ to: "/" }); }}
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] p-4 md:p-6 lg:p-8">{children}</main>
    </div>
  );
}
