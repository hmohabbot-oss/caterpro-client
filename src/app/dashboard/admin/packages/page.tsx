"use client";

import { useEffect, useState } from "react";
import { Loader2, Star, Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import { CateringPackage } from "@/types";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPackages = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: CateringPackage[] }>(
      "/api/packages?includeHidden=true&limit=50"
    )
      .then((res) => setPackages(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPackages();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleField = async (
    id: string,
    field: "isFeatured" | "isAvailable",
    value: boolean
  ) => {
    try {
      await apiFetch(`/api/packages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: value }),
      });
      toast.success("Package updated.");
      loadPackages();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this catering package?")) return;
    try {
      const res = await apiFetch<{ message: string }>(`/api/packages/${id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Package removed.");
      loadPackages();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage All Packages</h1>
        <p className="text-sm text-muted-text mt-1">
          Control package visibility, featured status on the homepage, and remove misleading packages.
        </p>
      </div>

      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[740px]">
            <thead className="border-b border-border-theme text-xs uppercase text-muted-text">
              <tr>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Partner</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Featured</th>
                <th className="py-3 pr-4">Visibility</th>
                <th className="py-3">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {packages.map((p) => (
                <tr key={p._id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-xs text-muted-text">{p.categoryName}</p>
                  </td>
                  <td className="py-3.5 pr-4">{p.businessName || p.managerName}</td>
                  <td className="py-3.5 pr-4 font-semibold">
                    {formatBDT(p.pricePerPerson)}
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      onClick={() => toggleField(p._id, "isFeatured", !p.isFeatured)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${p.isFeatured
                        ? "bg-gold/20 border-gold text-foreground"
                        : "border-border-theme text-muted-text"
                        }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${p.isFeatured ? "fill-gold text-gold" : ""}`} />
                      {p.isFeatured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="py-3.5 pr-4">
                    <button
                      onClick={() => toggleField(p._id, "isAvailable", !p.isAvailable)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-border-theme cursor-pointer"
                    >
                      {p.isAvailable ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          Visible
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-rose-500" />
                          Hidden
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3.5">
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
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