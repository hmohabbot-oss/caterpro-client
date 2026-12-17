"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Search,
  ClipboardCheck,
  CheckCircle2,
  PartyPopper,
  ShieldCheck,
  Layers,
  BadgeDollarSign,
  CalendarCheck,
  Lock,
  Star,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PackageCard from "@/components/PackageCard";
import AIAssistantWidget from "@/components/AIAssistantWidget";
import { apiFetch } from "@/lib/api";
import { CateringPackage, Category, Review } from "@/types";

const STEPS = [
  {
    icon: Search,
    title: "Explore Packages",
    desc: "Browse verified catering packages with transparent fixed per-person pricing and full menus.",
  },
  {
    icon: ClipboardCheck,
    title: "Submit Event Details",
    desc: "Share your event date, venue location, expected guest count, and special instructions.",
  },
  {
    icon: CheckCircle2,
    title: "Confirm Booking",
    desc: "Your Catering Manager reviews availability and confirms your booking with zero advance fee.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy & Pay Later",
    desc: "Celebrate stress-free and pay securely via SSLCommerz only after the service is completed.",
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    desc: "Every catering business is reviewed and authorized by the CaterPro Admin team.",
  },
  {
    icon: Layers,
    title: "Flexible Catering Packages",
    desc: "Tailored menus for weddings, corporate meetings, birthdays, and family dinners.",
  },
  {
    icon: BadgeDollarSign,
    title: "Transparent Fixed Pricing",
    desc: "No hidden charges or confusing negotiations—costs are calculated clearly per guest.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    desc: "Track live event progress from Confirmed to Preparation, In Progress, and Completed.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    desc: "Server-verified SSLCommerz transactions available strictly after service completion.",
  },
];

export default function HomePage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pkgRes, catRes, revRes] = await Promise.all([
          apiFetch<{ success: boolean; data: CateringPackage[] }>(
            "/api/packages/featured"
          ),
          apiFetch<{ success: boolean; data: Category[] }>("/api/categories"),
          apiFetch<{ success: boolean; data: Review[] }>("/api/reviews"),
        ]);
        if (!active) return;
        setPackages(pkgRes.data || []);
        setCategories(catRes.data || []);
        setReviews(revRes.data || []);
      } catch {
        // Leave empty states gracefully
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-forest text-ivory">
          <div className="absolute inset-0 opacity-20">
            <img
              src="https://images.unsplash.com/photo-1555244162-803834f70033?w=1600&q=80"
              alt="Catering banquet table"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gold/20 text-gold border border-gold/40">
                Pay After Service Completion
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                Elevated Catering for Every{" "}
                <span className="text-gold">Unforgettable Event</span>
              </h1>
              <p className="text-base sm:text-lg text-sage max-w-xl leading-relaxed">
                Discover verified catering partners, compare fixed-price menus transparently, track every preparation milestone, and pay online only after your event succeeds.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gold text-forest font-semibold text-sm hover:opacity-90 transition"
                >
                  Explore Catering Services
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-sage/60 text-ivory font-semibold text-sm hover:bg-white/10 transition"
                >
                  Become a Catering Partner
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5 hidden lg:block"
            >
              <div className="rounded-2xl overflow-hidden border border-gold/30 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1000&q=80"
                  alt="Signature catering feast"
                  className="w-full h-[380px] object-cover"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Featured Catering Packages */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                Curated Menus
              </p>
              <h2 className="text-3xl font-bold">Featured Catering Packages</h2>
            </div>
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline"
            >
              View All Packages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-96 rounded-xl bg-surface border border-border-theme animate-pulse"
                />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-14 rounded-xl bg-surface border border-border-theme text-muted-text">
              No featured packages are available right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition"
            >
              Browse All Catering Packages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* How CaterPro Works */}
        <section className="bg-muted-bg/60 border-y border-border-theme py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                Simple Process
              </p>
              <h2 className="text-3xl font-bold mb-3">How CaterPro Works</h2>
              <p className="text-muted-text text-sm sm:text-base">
                Book reliable catering services in four transparent steps.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {STEPS.map((step, idx) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="bg-surface border border-border-theme rounded-xl p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-forest/10 dark:bg-gold/15 flex items-center justify-center">
                      <step.icon className="w-5 h-5 text-gold" />
                    </div>
                    <span className="text-xs font-bold text-muted-text">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-text leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Catering Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
              Explore By Event
            </p>
            <h2 className="text-3xl font-bold">Popular Catering Categories</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/packages?category=${encodeURIComponent(cat._id)}`}
                className="group relative rounded-xl overflow-hidden h-52 border border-border-theme shadow-sm"
              >
                <img
                  src={
                    cat.image ||
                    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"
                  }
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-4">
                  <h3 className="text-ivory text-sm font-semibold leading-snug">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Why Choose CaterPro */}
        <section className="bg-surface border-y border-border-theme py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                Platform Benefits
              </p>
              <h2 className="text-3xl font-bold">Why Choose CaterPro?</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="p-6 rounded-xl bg-background border border-border-theme"
                >
                  <b.icon className="w-6 h-6 text-gold mb-3" />
                  <h3 className="text-base font-semibold mb-1.5">{b.title}</h3>
                  <p className="text-sm text-muted-text leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic Testimonials */}
        {reviews.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-2">
                Client Stories
              </p>
              <h2 className="text-3xl font-bold">What Our Customers Say</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((r) => (
                <div
                  key={r._id}
                  className="flex flex-col p-6 rounded-xl bg-surface border border-border-theme shadow-sm"
                >
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < r.rating
                            ? "text-gold fill-gold"
                            : "text-border-theme"
                          }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-text leading-relaxed flex-1 mb-4">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                  <div className="pt-3 border-t border-border-theme">
                    <p className="text-sm font-semibold">{r.customerName}</p>
                    {r.packageTitle && (
                      <p className="text-xs text-muted-text">{r.packageTitle}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Partner CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="rounded-2xl bg-forest text-ivory px-6 py-12 sm:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-xl space-y-2 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold">
                Own a Catering Business?
              </h2>
              <p className="text-sm sm:text-base text-sage">
                Join CaterPro to manage packages, menus, booking requests, and event progress from one dedicated dashboard.
              </p>
            </div>
            <Link
              href="/contact"
              className="px-6 py-3.5 rounded-xl bg-gold text-forest font-semibold text-sm hover:opacity-90 transition whitespace-nowrap"
            >
              Partner With CaterPro
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <AIAssistantWidget />
    </div>
  );
}