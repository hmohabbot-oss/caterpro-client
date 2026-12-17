"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (role?: string) => {
    if (role === "admin") router.push("/dashboard/admin");
    else if (role === "manager") router.push("/dashboard/manager");
    else router.push("/dashboard/customer");
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        toast.error(result.error.message || "Invalid email or password.");
        return;
      }

      const user = await refreshUser();
      toast.success("Welcome back to CaterPro!");
      redirectByRole(user?.role);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin + "/dashboard",
      });
    } catch {
      toast.error("Google sign-in is not configured yet.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-surface border border-border-theme rounded-2xl p-7 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <img
              src="/caterpro-signin-logo.png"
              alt="CaterPro"
              className="h-20 w-auto mx-auto mb-3 rounded-lg object-contain"
            />
            <h1 className="text-2xl font-bold">Sign In to CaterPro</h1>
            <p className="text-sm text-muted-text mt-1">
              Manage your catering bookings and event services
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg font-semibold text-sm bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              Sign In
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-text">
            <div className="flex-1 h-px bg-border-theme" />
            OR
            <div className="flex-1 h-px bg-border-theme" />
          </div>

          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full py-2.5 rounded-lg border border-border-theme bg-background text-sm font-medium hover:border-gold transition cursor-pointer"
          >
            Continue with Google
          </button>

          {/* Quick Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-border-theme">
            <p className="text-xs font-semibold text-muted-text mb-2.5">
              Quick Demo Fill:
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("customer@caterpro.com");
                  setPassword("Customer@1234");
                }}
                className="px-2 py-1.5 rounded-md text-xs font-medium border border-border-theme hover:border-gold transition cursor-pointer"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("royal@caterpro.com");
                  setPassword("Manager@1234");
                }}
                className="px-2 py-1.5 rounded-md text-xs font-medium border border-border-theme hover:border-gold transition cursor-pointer"
              >
                Manager
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@caterpro.com");
                  setPassword("Admin@1234");
                }}
                className="px-2 py-1.5 rounded-md text-xs font-medium border border-border-theme hover:border-gold transition cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-muted-text mt-6">
            New to CaterPro?{" "}
            <Link
              href="/register"
              className="font-semibold text-gold hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}