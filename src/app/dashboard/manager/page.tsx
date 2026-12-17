"use client";

import { useEffect, useState } from "react";
import {
  Package,
  ClipboardList,
  CalendarCheck,
  CheckCircle2,
  Wallet,
  Clock,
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

interface ManagerAnalytics {
  stats: {
    totalPackages: number;
    totalRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenue: number;
    successfulTransactions: number;
    awaitingPaymentCount: number;
  };
  statusDistribution: Array<{ status: string; count: number }>;
  monthlyRevenue: Array<{ label: string; revenue: number; transactions: number }>;
}

export default function ManagerDashboardPage() {
  const [data, setData] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: ManagerAnalytics }>(
      "/api/analytics/manager"
    )
      .then((res) => setData(res.data))
      .catch(() => { })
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
    totalPackages: 0,
    totalRequests: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    totalRevenue: 0,
    successfulTransactions: 0,
    awaitingPaymentCount: 0,
  };

  const cards = [
    { label: "Total Packages", value: s.totalPackages, icon: Package },
    { label: "Booking Requests", value: s.totalRequests, icon: ClipboardList },
    { label: "Confirmed Events", value: s.confirmedBookings, icon: CalendarCheck },
    { label: "Completed Events", value: s.completedEvents, icon: CheckCircle2 },
    { label: "Revenue Received", value: formatBDT(s.totalRevenue), icon: Wallet },
    { label: "Awaiting Payment", value: s.awaitingPaymentCount, icon: Clock },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          Catering Manager Overview
        </h1>
        <p className="text-sm text-muted-text mt-1">
          Successful transactions: <strong>{s.successfulTransactions}</strong>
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
          <h2 className="text-lg font-bold mb-4">Monthly Revenue (BDT)</h2>
          {!data?.monthlyRevenue?.length ? (
            <p className="text-sm text-muted-text py-12 text-center">
              No verified revenue records yet.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D4" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#173F35" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Booking Status Distribution</h2>
          {!data?.statusDistribution?.length ? (
            <p className="text-sm text-muted-text py-12 text-center">
              No booking requests yet.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D4" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#C49A55" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}