"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PackageCard from "@/components/PackageCard";
import AIAssistantWidget from "@/components/AIAssistantWidget";
import { apiFetch } from "@/lib/api";
import { CateringPackage, Category, Pagination } from "@/types";

function PackagesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => { });
  }, []);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category && category !== "all") params.set("category", category);
      if (minPrice.trim()) params.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await apiFetch<{
        success: boolean;
        data: CateringPackage[];
        pagination: Pagination;
      }>(`/api/packages?${params.toString()}`);

      setPackages(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPackages();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchPackages]);

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const hasFilters =
    Boolean(search.trim()) ||
    category !== "all" ||
    Boolean(minPrice.trim()) ||
    Boolean(maxPrice.trim()) ||
    sort !== "newest";

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
          All Catering Packages
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          Explore Catering Services
        </h1>
        <p className="text-sm sm:text-base text-muted-text">
          Compare transparent fixed-price catering packages from verified partners.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search packages by name..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>

          {/* Category */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Min & Max Price */}
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
              className="w-1/2 px-3 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
              className="w-1/2 px-3 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-theme text-sm">
          <div className="inline-flex items-center gap-2 text-muted-text">
            <SlidersHorizontal className="w-4 h-4 text-gold" />
            <span>
              Showing <strong className="text-foreground">{pagination.total}</strong>{" "}
              available package{pagination.total === 1 ? "" : "s"}
            </span>
          </div>

          {hasFilters && (
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-96 rounded-xl bg-surface border border-border-theme animate-pulse"
            />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-surface border border-border-theme">
          <p className="text-lg font-semibold mb-2">No matching packages found</p>
          <p className="text-sm text-muted-text mb-5">
            Try adjusting your search keywords, category, or price range.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-2 rounded-lg border border-border-theme bg-surface disabled:opacity-40 hover:border-gold transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {[...Array(pagination.totalPages)].map((_, idx) => {
            const p = idx + 1;
            return (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-semibold transition cursor-pointer ${p === page
                    ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                    : "bg-surface border border-border-theme hover:border-gold"
                  }`}
              >
                {p}
              </button>
            );
          })}
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            className="p-2 rounded-lg border border-border-theme bg-surface disabled:opacity-40 hover:border-gold transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </main>
  );
}

export default function PackagesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center py-20 text-muted-text">
            Loading packages...
          </div>
        }
      >
        <PackagesContent />
      </Suspense>
      <Footer />
      <AIAssistantWidget />
    </div>
  );
}