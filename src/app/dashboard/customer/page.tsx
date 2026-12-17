"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  PartyPopper,
  Wallet,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

interface CustomerAnalytics {
  stats: {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
  };
  recentBookings: Booking[];
}

export default function CustomerDashboardPage() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: CustomerAnalytics }>(
      "/api/analytics/customer"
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

  const stats = data?.stats || {
    totalBookings: 0,
    pendingRequests: 0,
    confirmedBookings: 0,
    completedEvents: 0,
    totalAmountPaid: 0,
  };

  const cards = [
    { label: "Total Bookings", value: stats.totalBookings, icon: CalendarCheck },
    { label: "Pending Requests", value: stats.pendingRequests, icon: Clock },
    { label: "Confirmed Bookings", value: stats.confirmedBookings, icon: CheckCircle2 },
    { label: "Completed Events", value: stats.completedEvents, icon: PartyPopper },
    { label: "Total Amount Paid", value: formatBDT(stats.totalAmountPaid), icon: Wallet },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Customer Overview</h1>
        <p className="text-sm text-muted-text mt-1">
          Track your event booking requests, preparation milestones, and payments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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

      <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">Recent Bookings</h2>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-gold hover:underline"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {!data?.recentBookings?.length ? (
          <div className="text-center py-10 text-muted-text text-sm">
            You haven&apos;t submitted any bookings yet.{" "}
            <Link href="/packages" className="text-gold font-semibold underline">
              Explore Packages
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
                <tr>
                  <th className="py-3 pr-4">Package</th>
                  <th className="py-3 pr-4">Event Date</th>
                  <th className="py-3 pr-4">Guests</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-theme">
                {data.recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 pr-4 font-medium">
                      <Link
                        href={`/dashboard/customer/bookings/${b._id}`}
                        className="hover:text-gold"
                      >
                        {b.packageTitle}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-muted-text whitespace-nowrap">
                      {new Date(b.eventDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4">{b.guestCount}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatBDT(b.totalAmount)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                    <td className="py-3">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}