import Link from "next/link";
import { ShieldAlert, Home } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-background text-foreground">
      <div className="w-16 h-16 rounded-2xl bg-surface border border-border-theme flex items-center justify-center mb-6 shadow-sm">
        <ShieldAlert className="w-8 h-8 text-gold" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-gold mb-2">
        403 Forbidden
      </p>
      <h1 className="text-3xl md:text-4xl font-bold mb-3">Unauthorized Access</h1>
      <p className="text-muted-text max-w-md mb-8">
        You do not have permission to view this dashboard or resource. Please sign in with the appropriate account role.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition"
        >
          Go to Login
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border border-border-theme bg-surface text-foreground hover:opacity-90 transition"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}