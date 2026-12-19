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
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-gold hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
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
            className="w-full py-2.5 rounded-lg border border-border-theme bg-background text-sm font-medium hover:border-gold transition cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48" className="w-5 h-5">
              <path fill="#4285F4" d="M48 24.5c0-1.57-.15-3.09-.38-4.55H24v9.02h13.49c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91C44.84 37.84 48 31.67 48 24.5Z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.27-8.28 2.27-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
              <path fill="#FBBC05" d="M10.54 28.56a14.4 14.4 0 0 1 0-9.12l-7.98-6.19a23.9 23.9 0 0 0 0 21.5l7.98-6.19Z" />
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.22C12.43 13.72 17.74 9.5 24 9.5Z" />
            </svg>
            Continue with Google
          </button>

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
