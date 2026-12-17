"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import PackageCard from "@/components/PackageCard";
import { apiFetch } from "@/lib/api";
import { CateringPackage } from "@/types";

export default function CustomerExplorePackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: CateringPackage[] }>(
      "/api/packages?limit=30"
    )
      .then((res) => setPackages(res.data || []))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Explore Catering Packages</h1>
        <p className="text-sm text-muted-text mt-1">
          Select any package to view its complete menu and submit a booking request.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-gold" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}