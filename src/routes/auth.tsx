import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

const authSearchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: (search) => authSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Admin Sign In — MODO WEAR" },
      { name: "description", content: "Sign in to the MODO WEAR admin dashboard." },
      { property: "og:title", content: "Admin Sign In — MODO WEAR" },
      { property: "og:description", content: "Sign in to manage MODO WEAR products and orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const safeTarget = redirect && redirect.startsWith("/") ? redirect : "/admin";
        navigate({ to: safeTarget as "/admin", replace: true });
      }
    });
  }, [navigate, redirect]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice("Password reset link sent. Check your inbox.");
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Account created");
          navigate({ to: "/admin", replace: true });
        } else {
          setNotice("Check your email to confirm your account before signing in.");
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      toast.success("Signed in");
      const safeTarget = redirect && redirect.startsWith("/") ? redirect : "/admin";
      navigate({ to: safeTarget as "/admin", replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="editorial-container flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md border border-border bg-background p-8 md:p-10">
        <p className="editorial-eyebrow text-muted-foreground">{BRAND.name}</p>
        <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight uppercase">
          {mode === "signin" && "Admin Sign In"}
          {mode === "signup" && "Create Admin Account"}
          {mode === "forgot" && "Reset Password"}
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="auth-email" className="block text-xs tracking-[0.12em] uppercase">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@modowear.np"
              className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
            />
          </div>

          {mode !== "forgot" && (
            <div>
              <label htmlFor="auth-password" className="block text-xs tracking-[0.12em] uppercase">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm focus:border-foreground focus:outline-none"
              />
            </div>
          )}

          {errorMsg && (
            <p role="alert" className="border border-destructive px-3 py-2 text-xs text-destructive">
              {errorMsg}
            </p>
          )}
          {notice && (
            <p className="border border-foreground bg-surface-subtle px-3 py-2 text-xs text-foreground">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary py-3.5 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                  ? "Create Account"
                  : "Send Reset Link"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
          {mode === "signin" ? (
            <>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="underline underline-offset-4 hover:text-foreground"
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="underline underline-offset-4 hover:text-foreground"
              >
                Forgot password?
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setMode("signin")}
              className="underline underline-offset-4 hover:text-foreground"
            >
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}