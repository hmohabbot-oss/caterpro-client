"use client";

import { useEffect, useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: Booking[] }>(
      "/api/bookings/manager?status=all"
    )
      .then((res) => setBookings(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadBookings();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const updateStatus = async (id: string, status: "confirmed" | "rejected") => {
    const label = status === "confirmed" ? "accept" : "reject";
    if (!confirm(`Are you sure you want to ${label} this booking request?`))
      return;
    try {
      await apiFetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "confirmed"
          ? "Booking confirmed! You can now track it under Confirmed Events."
          : "Booking request rejected."
      );
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Booking Requests</h1>
        <p className="text-sm text-muted-text mt-1">
          Accept or reject incoming requests based on availability. Fixed package prices cannot be modified.
        </p>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : bookings.length === 0 ? (
          <p className="text-center py-14 text-sm text-muted-text">
            No booking requests received yet.
          </p>
        ) : (
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Event Date</th>
                <th className="py-3 pr-4">Guests</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold">{b.customerName}</p>
                    <p className="text-xs text-muted-text">{b.eventLocation}</p>
                  </td>
                  <td className="py-3.5 pr-4 font-medium">{b.packageTitle}</td>
                  <td className="py-3.5 pr-4 text-muted-text whitespace-nowrap">
                    {new Date(b.eventDate).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 pr-4">{b.guestCount}</td>
                  <td className="py-3.5 pr-4 font-semibold">
                    {formatBDT(b.totalAmount)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={b.bookingStatus} />
                  </td>
                  <td className="py-3.5">
                    {b.bookingStatus === "pending" ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateStatus(b._id, "confirmed")}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-forest text-ivory text-xs font-semibold hover:opacity-90 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          onClick={() => updateStatus(b._id, "rejected")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-text">Reviewed</span>
                    )}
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