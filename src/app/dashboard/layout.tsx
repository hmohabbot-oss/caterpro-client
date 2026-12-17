"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import DashboardShell from "@/components/DashboardShell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (pathname.startsWith("/dashboard/admin") && user.role !== "admin") {
      router.replace("/unauthorized");
    } else if (
      pathname.startsWith("/dashboard/manager") &&
      user.role !== "manager"
    ) {
      router.replace("/unauthorized");
    } else if (
      pathname.startsWith("/dashboard/customer") &&
      user.role !== "customer"
    ) {
      router.replace("/unauthorized");
    }
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
        <p className="text-sm text-muted-text">Loading your workspace...</p>
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}