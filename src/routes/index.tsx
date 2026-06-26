import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, User as UserIcon, Eye, EyeOff, ArrowRight } from "lucide-react";
import { signIn, getUser, dummyUsers, type Role } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — Iravya Attendance" },
      { name: "description", content: "Sign in to manage workforce attendance, sites, devices, and alerts." },
    ],
  }),
  component: SignIn,
});

const presets: { role: Role; label: string; tag: string; email: string; password: string }[] =
  dummyUsers.map((u) => ({
    role: u.role,
    label: u.name,
    tag: u.role,
    email: u.email,
    password: u.password,
  }));

function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect after mount to avoid SSR hydration mismatch.
  useEffect(() => {
    if (getUser()) navigate({ to: "/home", replace: true });
  }, [navigate]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const user = signIn(email, password);
    if (!user) {
      setError("Invalid email or password");
      toast.error("Invalid email or password");
      return;
    }
    toast.success(`Welcome, ${user.name}`);
    navigate({ to: "/home" });
  };

  const useCreds = (p: typeof presets[number]) => {
    setEmail(p.email);
    setPassword(p.password);
    setError(null);
  };


  return (
    <div className="auth-bg flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold text-white text-2xl font-bold shadow-lg">I</div>
          <p className="mt-3 text-lg font-semibold text-white">Iravya · Attendance</p>
          <p className="text-[11px] uppercase tracking-widest text-white/70">Workforce SaaS</p>
        </div>

        <div className="rounded-2xl bg-card p-7 shadow-2xl shadow-black/30">
          <div className="text-center">
            <h1 className="text-xl font-bold tracking-tight">Sign In</h1>
            <p className="mt-1 text-xs text-muted-foreground">Enter your credentials to continue</p>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-3">
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" required />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type={showPw ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="px-9" required />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Toggle password visibility">
                {showPw ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
            {error && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">{error}</p>
            )}
            <Button type="submit" className="mt-2 h-11 w-full bg-maroon text-white hover:bg-maroon-dark">Sign In</Button>

          </form>

          <div className="mt-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Default credentials</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="mt-4 space-y-2">
            {presets.map((p) => (
              <div key={p.role} className="flex items-center justify-between gap-3 rounded-lg border bg-background p-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{p.label}</p>
                    <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-secondary-foreground">{p.tag}</span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">{p.email} / {p.password}</p>
                </div>
                <button type="button" onClick={() => useCreds(p)} className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-maroon">
                  Use <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-white/60">© 2026 Iravya · Workforce Attendance Suite</p>
      </div>
    </div>
  );
}
