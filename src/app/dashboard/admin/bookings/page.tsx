"use client";

import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("bookingStatus", status);

      apiFetch<{ success: boolean; data: Booking[] }>(
        `/api/bookings/admin?${params.toString()}`
      )
        .then((res) => setBookings(res.data || []))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">All Platform Bookings</h1>
          <p className="text-sm text-muted-text mt-1">
            Monitor and filter catering bookings across all managers and customers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or package..."
              className="pl-9 pr-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : bookings.length === 0 ? (
          <p className="text-center py-12 text-sm text-muted-text">
            No bookings matched your filter.
          </p>
        ) : (
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Manager</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Booking</th>
                <th className="py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-3.5 pr-4 font-semibold">{b.customerName}</td>
                  <td className="py-3.5 pr-4">{b.packageTitle}</td>
                  <td className="py-3.5 pr-4 text-muted-text">
                    {b.businessName || b.managerName}
                  </td>
                  <td className="py-3.5 pr-4 whitespace-nowrap text-muted-text">
                    {new Date(b.eventDate).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 pr-4 font-semibold">
                    {formatBDT(b.totalAmount)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={b.bookingStatus} />
                  </td>
                  <td className="py-3.5">
                    <StatusBadge status={b.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}