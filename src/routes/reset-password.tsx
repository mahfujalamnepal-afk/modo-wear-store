import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — MODO WEAR" },
      { name: "description", content: "Set a new password for your MODO WEAR admin account." },
      { property: "og:title", content: "Reset Password — MODO WEAR" },
      { property: "og:description", content: "Reset your MODO WEAR password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [isRecovery, setIsRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      setIsRecovery(true);
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Password updated");
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="editorial-container flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md border border-border p-8">
        <h1 className="font-display text-2xl font-semibold uppercase">Set New Password</h1>
        {!isRecovery ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Open this page from your password recovery email link to set a new password.
          </p>
        ) : (
          <form onSubmit={handleUpdate} className="mt-6 space-y-5">
            <div>
              <label htmlFor="new-password" className="block text-xs tracking-[0.12em] uppercase">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm"
              />
            </div>
            {errorMsg && <p className="text-xs text-destructive">{errorMsg}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary py-3.5 text-xs font-semibold tracking-[0.18em] text-primary-foreground uppercase"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}