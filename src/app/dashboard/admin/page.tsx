"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  Package,
  CalendarCheck,
  CheckCircle2,
  Wallet,
  Loader2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch, formatBDT } from "@/lib/api";

interface AdminAnalytics {
  stats: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    totalCompletedEvents: number;
    totalRevenueReceived: number;
    awaitingPaymentCount: number;
  };
  statusDistribution: Array<{ status: string; count: number }>;
  monthlyRevenue: Array<{ label: string; revenue: number }>;
  popularPackages: Array<{
    _id: string;
    packageTitle: string;
    categoryName: string;
    bookings: number;
    revenue: number;
  }>;
  bookingsPerManager: Array<{
    _id: string;
    managerName: string;
    businessName?: string;
    totalBookings: number;
    revenue: number;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: AdminAnalytics }>("/api/analytics/admin")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-7 h-7 animate-spin text-gold" />
      </div>
    );
  }

  const s = data?.stats || {
    totalCustomers: 0,
    totalManagers: 0,
    totalPackages: 0,
    totalBookings: 0,
    totalCompletedEvents: 0,
    totalRevenueReceived: 0,
    awaitingPaymentCount: 0,
  };

  const cards = [
    { label: "Total Customers", value: s.totalCustomers, icon: Users },
    { label: "Catering Managers", value: s.totalManagers, icon: UserCheck },
    { label: "Total Packages", value: s.totalPackages, icon: Package },
    { label: "Total Bookings", value: s.totalBookings, icon: CalendarCheck },
    { label: "Completed Events", value: s.totalCompletedEvents, icon: CheckCircle2 },
    { label: "Revenue Received", value: formatBDT(s.totalRevenueReceived), icon: Wallet },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Overview</h1>
        <p className="text-sm text-muted-text mt-1">
          Platform-wide analytics powered by MongoDB aggregation pipelines. Awaiting payment:{" "}
          <strong>{s.awaitingPaymentCount}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="p-5 rounded-xl bg-surface border border-border-theme shadow-sm"
          >
            <c.icon className="w-5 h-5 text-gold mb-3" />
            <p className="text-xs text-muted-text font-medium">{c.label}</p>
            <p className="text-2xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Booking Status Distribution</h2>
          {!data?.statusDistribution?.length ? (
            <p className="text-sm text-muted-text text-center py-12">
              No bookings yet.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D4" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#173F35" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Most Popular Packages</h2>
          {!data?.popularPackages?.length ? (
            <p className="text-sm text-muted-text text-center py-12">
              No package booking data yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.popularPackages.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-background border border-border-theme text-sm"
                >
                  <div>
                    <p className="font-semibold">{p.packageTitle}</p>
                    <p className="text-xs text-muted-text">{p.categoryName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gold">{p.bookings} bookings</p>
                    <p className="text-xs text-muted-text">
                      {formatBDT(p.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {data?.bookingsPerManager?.length ? (
        <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm overflow-x-auto">
          <h2 className="text-lg font-bold mb-4">Bookings by Catering Manager</h2>
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Manager / Business</th>
                <th className="py-3 pr-4">Total Bookings</th>
                <th className="py-3">Revenue Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {data.bookingsPerManager.map((m) => (
                <tr key={m._id}>
                  <td className="py-3 pr-4 font-semibold">
                    {m.businessName || m.managerName}
                  </td>
                  <td className="py-3 pr-4">{m.totalBookings}</td>
                  <td className="py-3 font-semibold text-gold">
                    {formatBDT(m.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}