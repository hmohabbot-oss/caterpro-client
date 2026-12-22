"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking, UserProfile } from "@/types";

export interface AdminBookingFilters {
  search: string;
  managerId: string;
  bookingStatus: string;
  paymentStatus: string;
  dateFrom: string;
  dateTo: string;
}

export default function AdminBookingsPage({
  initialFilters,
}: {
  initialFilters: AdminBookingFilters;
}) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState(initialFilters.search);
  const [managerId, setManagerId] = useState(initialFilters.managerId);
  const [bookingStatus, setBookingStatus] = useState(initialFilters.bookingStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialFilters.paymentStatus);
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: UserProfile[] }>("/api/admin/managers")
      .then((res) => setManagers(res.data || []))
      .catch(() => toast.error("Failed to load manager filters."));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (managerId !== "all") params.set("managerId", managerId);
      if (bookingStatus !== "all") params.set("bookingStatus", bookingStatus);
      if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}`
      );

      apiFetch<{ success: boolean; data: Booking[] }>(
        `/api/bookings/admin?${query}`
      )
        .then((res) => setBookings(res.data || []))
        .catch((error) => {
          setBookings([]);
          toast.error(error instanceof Error ? error.message : "Failed to load bookings.");
        })
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, managerId, bookingStatus, paymentStatus, dateFrom, dateTo]);

  const clearFilters = () => {
    setSearch("");
    setManagerId("all");
    setBookingStatus("all");
    setPaymentStatus("all");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">All Platform Bookings</h1>
        <p className="text-sm text-muted-text mt-1">
          Monitor and filter catering bookings across all managers and customers.
        </p>
      </div>
      <div className="bg-surface border border-border-theme rounded-2xl p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, email or package..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border-theme bg-background text-sm"
            />
          </div>
          <select value={managerId} onChange={(e) => setManagerId(e.target.value)} className="px-3 py-2 rounded-lg border border-border-theme bg-background text-sm">
            <option value="all">All Managers</option>
            {managers.map((manager) => (
              <option key={manager._id || manager.id} value={manager._id || manager.id}>
                {manager.businessName || manager.name}
              </option>
            ))}
          </select>
          <select value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-border-theme bg-background text-sm">
            <option value="all">All Booking Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-border-theme bg-background text-sm">
            <option value="all">All Payment Statuses</option>
            <option value="unpaid">Unpaid</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border-theme bg-background text-xs text-muted-text">
            From
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-foreground" />
          </label>
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border-theme bg-background text-xs text-muted-text">
            To
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-foreground" />
          </label>
        </div>
        {(search || managerId !== "all" || bookingStatus !== "all" || paymentStatus !== "all" || dateFrom || dateTo) && (
          <button onClick={clearFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline cursor-pointer">
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : bookings.length === 0 ? (
          <p className="text-center py-12 text-sm text-muted-text">No bookings matched your filters.</p>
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
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td className="py-3.5 pr-4 font-semibold">{booking.customerName}</td>
                  <td className="py-3.5 pr-4">{booking.packageTitle}</td>
                  <td className="py-3.5 pr-4 text-muted-text">{booking.businessName || booking.managerName}</td>
                  <td className="py-3.5 pr-4 whitespace-nowrap text-muted-text">{new Date(booking.eventDate).toLocaleDateString()}</td>
                  <td className="py-3.5 pr-4 font-semibold">{formatBDT(booking.totalAmount)}</td>
                  <td className="py-3.5 pr-4"><StatusBadge status={booking.bookingStatus} /></td>
                  <td className="py-3.5"><StatusBadge status={booking.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
