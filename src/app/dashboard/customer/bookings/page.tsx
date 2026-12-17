"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: Booking[] }>("/api/bookings/my")
      .then((res) => setBookings(res.data || []))
      .catch(() => toast.error("Failed to load bookings."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadBookings();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCancel = async (id: string) => {
    if (!confirm("Cancel this pending booking request?")) return;
    try {
      await apiFetch(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      toast.success("Booking cancelled.");
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-sm text-muted-text mt-1">
          View all your requests, track event progress, and pay after service completion.
        </p>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-14 text-muted-text text-sm">
            No bookings yet.{" "}
            <Link href="/packages" className="text-gold font-semibold underline">
              Browse packages
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Event Date</th>
                <th className="py-3 pr-4">Guests</th>
                <th className="py-3 pr-4">Total Amount</th>
                <th className="py-3 pr-4">Booking Status</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-3.5 pr-4 font-semibold">{b.packageTitle}</td>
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
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={b.paymentStatus} />
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/customer/bookings/${b._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-border-theme hover:border-gold transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </Link>
                      {b.bookingStatus === "pending" && (
                        <button
                          onClick={() => handleCancel(b._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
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