"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Star,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking } from "@/types";

const WORKFLOW_STEPS = [
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

export default function CustomerBookingDetailsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = String(params.id || "");
  const paymentResult = searchParams.get("payment");

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewing, setReviewing] = useState(false);

  const loadBooking = useCallback(() => {
    setLoading(true);
    apiFetch<{ success: boolean; data: Booking }>(`/api/bookings/${id}`)
      .then((res) => setBooking(res.data))
      .catch(() => setBooking(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => {
      void loadBooking();
    }, 0);
    return () => clearTimeout(timer);
  }, [id, loadBooking]);

  useEffect(() => {
    if (paymentResult === "success") {
      toast.info("Checkout completed. Waiting for Stripe to verify the payment...");
    } else if (paymentResult === "failed") {
      toast.error("Payment failed. Please try again.");
    } else if (paymentResult === "cancelled") {
      toast.info("Payment was cancelled.");
    } else if (paymentResult === "error") {
      toast.error("We could not confirm the payment. Please check your booking status.");
    }
  }, [paymentResult]);

  useEffect(() => {
    if (paymentResult !== "success" || !id) return;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refreshPaymentStatus = async () => {
      try {
        const res = await apiFetch<{ success: boolean; data: Booking }>(
          `/api/bookings/${id}`
        );
        if (cancelled) return;
        setBooking(res.data);
        if (res.data.paymentStatus === "paid") {
          toast.success("Payment verified and completed successfully!");
          return;
        }
        if (res.data.paymentStatus === "failed") {
          toast.error("Payment failed. Please try again.");
          return;
        }
      } catch {
        // Keep checking briefly while the Stripe webhook is being processed.
      }

      attempts += 1;
      if (attempts < 15 && !cancelled) {
        timer = setTimeout(() => void refreshPaymentStatus(), 2000);
      } else if (!cancelled) {
        toast.info("Payment is still processing. Refresh this page to check its status.");
      }
    };

    void refreshPaymentStatus();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id, paymentResult]);

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        checkoutUrl: string;
      }>("/api/payments/stripe/checkout-session", {
        method: "POST",
        body: JSON.stringify({ bookingId: booking._id }),
      });
      if (!res.checkoutUrl) throw new Error("Stripe did not return a Checkout URL.");
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not start payment."
      );
      setPaying(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setReviewing(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: booking._id,
          rating,
          comment: comment.trim(),
        }),
      });
      toast.success("Review submitted! Thank you for your feedback.");
      setComment("");
      loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-7 h-7 animate-spin text-gold" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-16">
        <p className="text-lg font-semibold mb-3">Booking not found</p>
        <Link
          href="/dashboard/customer/bookings"
          className="text-gold font-semibold underline"
        >
          Back to My Bookings
        </Link>
      </div>
    );
  }

  const stepIndex = WORKFLOW_STEPS.findIndex(
    (s) => s.key === booking.bookingStatus
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-text hover:text-gold"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Bookings
      </Link>

      <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-theme pb-4">
          <div>
            <h1 className="text-2xl font-bold">{booking.packageTitle}</h1>
            <p className="text-sm text-muted-text mt-1">
              {booking.businessName || booking.managerName} &bull;{" "}
              {new Date(booking.eventDate).toLocaleDateString()} &bull;{" "}
              {booking.eventLocation}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.bookingStatus} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        {/* 4-Step Event Progress Tracker */}
        {stepIndex >= 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
            {WORKFLOW_STEPS.map((step, idx) => {
              const reached = idx <= stepIndex;
              return (
                <div
                  key={step.key}
                  className={`p-3 rounded-xl border text-center text-xs font-semibold ${reached
                    ? "bg-forest text-ivory border-forest"
                    : "bg-background text-muted-text border-border-theme"
                    }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        )}

        {/* Cost Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-muted-bg/60 border border-border-theme text-sm">
          <div>
            <p className="text-xs text-muted-text">Price Per Person</p>
            <p className="font-bold text-base">
              {formatBDT(booking.pricePerPerson)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-text">Guest Count</p>
            <p className="font-bold text-base">{booking.guestCount} guests</p>
          </div>
          <div>
            <p className="text-xs text-muted-text">Total Booking Amount</p>
            <p className="font-bold text-lg text-gold">
              {formatBDT(booking.totalAmount)}
            </p>
          </div>
        </div>

        {booking.specialInstructions && (
          <div className="text-sm">
            <span className="font-semibold">Special Instructions: </span>
            <span className="text-muted-text">{booking.specialInstructions}</span>
          </div>
        )}

        {/* Pay After Service Completion Action */}
        {booking.bookingStatus === "completed" &&
          booking.paymentStatus !== "paid" && (
            <div className="p-5 rounded-xl bg-gold/10 border border-gold/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-base">
                  Event Completed – Awaiting Payment
                </h3>
                <p className="text-xs text-muted-text mt-0.5">
                  Pay the full amount securely using Stripe Checkout.
                </p>
              </div>
              <button
                onClick={handlePayNow}
                disabled={paying}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {paying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                Pay {formatBDT(booking.totalAmount)}
              </button>
            </div>
          )}

        {booking.paymentStatus === "failed" && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 flex items-center gap-2.5 text-sm text-rose-700 dark:text-rose-200">
            <XCircle className="w-5 h-5 shrink-0" />
            The last payment attempt failed or expired. You can try again securely with Stripe.
          </div>
        )}

        {booking.paymentStatus === "paid" && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold text-emerald-800 dark:text-emerald-200">
                Payment Verified &amp; Completed
              </p>
              {booking.transactionId && (
                <p className="text-xs text-muted-text">
                  Transaction ID: {booking.transactionId}
                </p>
              )}
            </div>
          </div>
        )}

        {booking.bookingStatus === "rejected" && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 flex items-center gap-2.5 text-sm text-rose-700 dark:text-rose-200">
            <XCircle className="w-5 h-5 shrink-0" />
            This booking request was declined by the Catering Manager.
          </div>
        )}
      </div>

      {/* Included Menu Items */}
      <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold mb-4">Included Menu Items</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(booking.includedMenuItems || []).map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-border-theme bg-background"
            >
              <p className="text-[11px] font-semibold uppercase text-gold">
                {item.category}
              </p>
              <p className="text-sm font-semibold">{item.name}</p>
              {item.description && (
                <p className="text-xs text-muted-text mt-0.5">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Review Form after Completed & Paid */}
      {booking.bookingStatus === "completed" &&
        booking.paymentStatus === "paid" &&
        !booking.hasReviewed && (
          <form
            onSubmit={handleReviewSubmit}
            className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-bold">Leave a Review</h2>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${star <= rating
                      ? "text-gold fill-gold"
                      : "text-border-theme"
                      }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the food quality and service..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              disabled={reviewing}
              className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm disabled:opacity-60 cursor-pointer"
            >
              {reviewing ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
    </div>
  );
}
