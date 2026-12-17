"use client";

import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import { CateringPackage } from "@/types";
import { formatBDT } from "@/lib/api";

export default function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <div className="group flex flex-col h-full bg-surface border border-border-theme rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      <div className="relative h-52 w-full overflow-hidden bg-muted-bg shrink-0">
        <img
          src={pkg.image}
          alt={pkg.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-forest/90 text-ivory backdrop-blur-sm">
          {pkg.categoryName}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-lg font-semibold leading-snug mb-2 line-clamp-1">
          {pkg.title}
        </h3>
        <p className="text-sm text-muted-text leading-relaxed mb-4 line-clamp-2 flex-1">
          {pkg.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-border-theme mb-4 text-sm">
          <div>
            <span className="text-lg font-bold text-foreground">
              {formatBDT(pkg.pricePerPerson)}
            </span>
            <span className="text-xs text-muted-text"> / person</span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-muted-text text-xs font-medium">
            <Users className="w-4 h-4 text-gold" />
            Min {pkg.minGuests} guests
          </div>
        </div>

        <Link
          href={`/packages/${pkg._id}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition mt-auto"
        >
          View Details
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}