"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  CalendarCheck,
  User,
  Users,
  ClipboardList,
  CreditCard,
  Tags,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  Home,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { UserRole } from "@/types";
import { toast } from "sonner";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Package },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/profile", label: "Profile", icon: User },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Manage Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarCheck },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Manage Managers", icon: Users },
    { href: "/dashboard/admin/customers", label: "Manage Customers", icon: User },
    { href: "/dashboard/admin/packages", label: "Manage Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;
  const items = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.customer;

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-sidebar text-ivory flex flex-col border-r border-[#264e44] transition-transform duration-200 shrink-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center">
            <img
              src="/caterpro-navbar-dark.png"
              alt="CaterPro"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {items.map((item) => {
            const isRoot =
              item.href === "/dashboard/customer" ||
              item.href === "/dashboard/manager" ||
              item.href === "/dashboard/admin";
            const active = isRoot
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${active
                    ? "bg-gold text-forest font-semibold"
                    : "text-sage hover:bg-white/10 hover:text-ivory"
                  }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-sage hover:bg-white/10 hover:text-ivory transition"
          >
            <Home className="w-4 h-4" />
            Back to Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-rose-300 hover:bg-white/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-navbar border-b border-border-theme px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-border-theme bg-surface"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-sm font-semibold capitalize">
                {user.role} Dashboard
              </p>
              <p className="text-xs text-muted-text hidden sm:block">
                Signed in as {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-border-theme bg-surface hover:border-gold transition cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-gold" />
              ) : (
                <Moon className="w-4 h-4 text-forest" />
              )}
            </button>
            <div className="flex items-center gap-2.5">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-border-theme"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-forest text-ivory flex items-center justify-center text-xs font-semibold">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <span className="text-sm font-medium hidden sm:inline max-w-[140px] truncate">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}