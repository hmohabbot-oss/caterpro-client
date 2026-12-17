"use client";

import { useEffect, useState } from "react";
import { Loader2, Wallet, Clock } from "lucide-react";
import { apiFetch, formatBDT } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { Booking, PaymentRecord } from "@/types";

interface AdminPaymentsData {
  payments: PaymentRecord[];
  awaitingPayment: Booking[];
  totalRevenue: number;
}

export default function AdminTransactionsPage() {
  const [data, setData] = useState<AdminPaymentsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: AdminPaymentsData }>("/api/payments/admin")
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Transactions</h1>
        <p className="text-sm text-muted-text mt-1">
          Monitor platform revenue, SSLCommerz transactions, and unpaid completed events.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-surface border border-border-theme shadow-sm">
          <Wallet className="w-5 h-5 text-gold mb-2" />
          <p className="text-xs text-muted-text">Total Platform Revenue</p>
          <p className="text-2xl font-bold mt-1">
            {formatBDT(data?.totalRevenue || 0)}
          </p>
        </div>
        <div className="p-5 rounded-xl bg-surface border border-border-theme shadow-sm">
          <Clock className="w-5 h-5 text-gold mb-2" />
          <p className="text-xs text-muted-text">
            Completed Bookings Awaiting Payment
          </p>
          <p className="text-2xl font-bold mt-1">
            {data?.awaitingPayment?.length || 0}
          </p>
        </div>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm overflow-x-auto">
        <h2 className="text-lg font-bold mb-4">All Transactions</h2>
        {!data?.payments?.length ? (
          <p className="text-sm text-muted-text text-center py-10">
            No transactions yet.
          </p>
        ) : (
          <table className="w-full text-sm text-left min-w-[700px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Transaction ID</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Manager</th>
                <th className="py-3 pr-4">Amount</th>
                <th className="py-3 pr-4">Method</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {data.payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 pr-4 font-mono text-xs">
                    {p.transactionId}
                  </td>
                  <td className="py-3 pr-4">{p.customerName}</td>
                  <td className="py-3 pr-4 text-muted-text">{p.managerName}</td>
                  <td className="py-3 pr-4 font-semibold">
                    {formatBDT(p.amount)}
                  </td>
                  <td className="py-3 pr-4 text-muted-text">{p.paymentMethod}</td>
                  <td className="py-3">
                    <StatusBadge status={p.status} />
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