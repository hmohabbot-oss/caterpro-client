"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { PaymentRecord } from "@/types";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ success: boolean; data: PaymentRecord[] }>("/api/payments/my")
      .then((res) => setPayments(res.data || []))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Payment history could not be loaded.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payment History</h1>
        <p className="text-sm text-muted-text mt-1">Payments for your CaterPro bookings.</p>
      </div>
      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-gold" /></div>
        ) : error ? (
          <p role="alert" className="text-center py-12 text-sm text-rose-600 dark:text-rose-400">{error}</p>
        ) : payments.length === 0 ? (
          <p className="text-center py-12 text-sm text-muted-text">No payment records yet.</p>
        ) : (
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Transaction</th>
                <th className="py-3 pr-4">Booking</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Payment Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {payments.map((payment) => (
                <tr key={payment._id}>
                  <td className="py-3.5 pr-4 font-mono text-xs">{payment.transactionId}</td>
                  <td className="py-3.5 pr-4">
                    <Link href={`/dashboard/customer/bookings/${payment.bookingId}`} className="text-gold hover:underline">
                      {payment.bookingId.slice(-8)}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4">{payment.packageTitle}</td>
                  <td className="py-3.5 pr-4 font-semibold">
                    {payment.currency === "BDT" || !payment.currency
                      ? formatBDT(payment.amount)
                      : `${payment.currency} ${payment.amount.toLocaleString()}`}
                  </td>
                  <td className="py-3.5 pr-4"><StatusBadge status={payment.status} /></td>
                  <td className="py-3.5 text-muted-text">
                    {payment.paidAt || payment.createdAt
                      ? new Date(payment.paidAt || payment.createdAt).toLocaleString()
                      : "—"}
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
