"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { UserProfile } from "@/types";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const loadManagers = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: UserProfile[] }>("/api/admin/managers")
      .then((res) => setManagers(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadManagers();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleStatus = async (m: UserProfile) => {
    const id = m._id || m.id;
    const nextStatus = m.status === "active" ? "inactive" : "active";
    try {
      await apiFetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(`Manager account marked as ${nextStatus}.`);
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Catering Managers</h1>
        <p className="text-sm text-muted-text mt-1">
          View registered partners, associated packages/bookings, and control account status.
        </p>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[680px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Manager</th>
                <th className="py-3 pr-4">Business</th>
                <th className="py-3 pr-4">Packages</th>
                <th className="py-3 pr-4">Bookings</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {managers.map((m) => (
                <tr key={m._id || m.id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-xs text-muted-text">{m.email}</p>
                  </td>
                  <td className="py-3.5 pr-4">{m.businessName || "—"}</td>
                  <td className="py-3.5 pr-4">{m.packageCount || 0}</td>
                  <td className="py-3.5 pr-4">{m.bookingCount || 0}</td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={m.status || "active"} />
                  </td>
                  <td className="py-3.5">
                    <button
                      onClick={() => toggleStatus(m)}
                      className="px-3 py-1.5 rounded-lg border border-border-theme text-xs font-semibold hover:border-gold cursor-pointer"
                    >
                      {m.status === "active" ? "Deactivate" : "Activate"}
                    </button>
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