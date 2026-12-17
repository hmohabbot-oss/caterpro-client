"use client";

import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import { UserProfile, UserRole } from "@/types";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = (q = "") => {
    setLoading(true);
    apiFetch<{ success: boolean; data: UserProfile[] }>(
      `/api/admin/customers?search=${encodeURIComponent(q)}`
    )
      .then((res) => setUsers(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(() => loadUsers(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const changeRole = async (user: UserProfile, role: UserRole) => {
    const id = user._id || user.id;
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`Updated ${user.name}'s role to ${role}.`);
      loadUsers(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Users &amp; Customers</h1>
          <p className="text-sm text-muted-text mt-1">
            Search users and authorize roles (Customer, Manager, or Admin).
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border-theme bg-surface text-sm focus:outline-none focus:border-gold"
          />
        </div>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[640px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Name &amp; Email</th>
                <th className="py-3 pr-4">Current Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {users.map((u) => (
                <tr key={u._id || u.id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-muted-text">{u.email}</p>
                  </td>
                  <td className="py-3.5 pr-4 capitalize font-medium">{u.role}</td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge status={u.status || "active"} />
                  </td>
                  <td className="py-3.5">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u, e.target.value as UserRole)}
                      className="px-3 py-1.5 rounded-lg border border-border-theme bg-background text-xs font-semibold focus:outline-none focus:border-gold"
                    >
                      <option value="customer">Customer</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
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