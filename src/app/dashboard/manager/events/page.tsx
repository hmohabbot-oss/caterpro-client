"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

const NEXT_STAGE: Record<string, { status: string; label: string }> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Mark In Progress" },
  in_progress: { status: "completed", label: "Mark Completed" },
};

export default function ManagerEventsPage() {
  const [events, setEvents] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: Booking[] }>(
      "/api/bookings/manager?status=confirmed_group"
    )
      .then((res) => setEvents(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const advanceStatus = async (id: string, nextStatus: string) => {
    if (
      nextStatus === "completed" &&
      !confirm(
        "Mark this event as Completed? This enables the customer to pay the full amount online."
      )
    )
      return;
    try {
      await apiFetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(`Event updated to ${nextStatus.replace("_", " ")}.`);
      loadEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Confirmed Events</h1>
        <p className="text-sm text-muted-text mt-1">
          Workflow: Confirmed &rarr; Preparation &rarr; In Progress &rarr; Completed. Only backend payment verification can mark a booking as Paid.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-gold" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-surface border border-border-theme rounded-2xl p-12 text-center text-muted-text text-sm">
          No confirmed events yet. Accept a pending request from Booking Requests first.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((ev) => {
            const next = NEXT_STAGE[ev.bookingStatus];
            return (
              <div
                key={ev._id}
                className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-base">{ev.packageTitle}</h3>
                    <p className="text-xs text-muted-text mt-0.5">
                      {ev.customerName} &bull;{" "}
                      {new Date(ev.eventDate).toLocaleDateString()} &bull;{" "}
                      {ev.guestCount} guests
                    </p>
                    <p className="text-xs text-muted-text">{ev.eventLocation}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={ev.bookingStatus} />
                    <StatusBadge status={ev.paymentStatus} />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border-theme">
                  <span className="font-bold text-gold">
                    {formatBDT(ev.totalAmount)}
                  </span>
                  {next ? (
                    <button
                      onClick={() => advanceStatus(ev._id, next.status)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      {next.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-muted-text">
                      {ev.paymentStatus === "paid"
                        ? "Completed & Paid"
                        : "Awaiting Customer Payment"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}