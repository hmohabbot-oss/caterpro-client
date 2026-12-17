"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  UtensilsCrossed,
  Building2,
  Phone,
  MapPin,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistantWidget from "@/components/AIAssistantWidget";
import { apiFetch, formatBDT } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { CateringPackage } from "@/types";

export default function PackageDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = String(params.id || "");

  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(50);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ success: boolean; data: CateringPackage }>(`/api/packages/${id}`)
      .then((res) => {
        setPkg(res.data);
        setGuestCount(res.data.minGuests || 50);
      })
      .catch(() => setPkg(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info("Please login as a Customer to book this package.");
      router.push("/login");
      return;
    }
    if (user.role !== "customer") {
      toast.error("Only Customer accounts can submit booking requests.");
      return;
    }
    if (!pkg) return;
    if (guestCount < pkg.minGuests) {
      toast.error(`Minimum guest requirement is ${pkg.minGuests}.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; data: { _id: string } }>(
        "/api/bookings",
        {
          method: "POST",
          body: JSON.stringify({
            packageId: pkg._id,
            eventDate,
            eventLocation: eventLocation.trim(),
            guestCount: Number(guestCount),
            specialInstructions: specialInstructions.trim(),
          }),
        }
      );
      toast.success("Booking request submitted! Zero payment required now.");
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit booking request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
          <h1 className="text-2xl font-bold mb-2">Package Not Found</h1>
          <p className="text-muted-text mb-6">
            This catering package may have been removed or archived.
          </p>
          <Link
            href="/packages"
            className="px-5 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm"
          >
            Back to Packages
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const estimatedTotal = Number(pkg.pricePerPerson) * Number(guestCount || 0);
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/packages"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-text hover:text-gold mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Packages
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl overflow-hidden border border-border-theme bg-surface shadow-sm">
              <img
                src={pkg.image}
                alt={pkg.title}
                className="w-full h-72 sm:h-96 object-cover"
              />
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-forest/10 text-forest dark:bg-gold/20 dark:text-gold">
                    {pkg.categoryName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-text">
                    <Users className="w-4 h-4 text-gold" />
                    Minimum {pkg.minGuests} guests
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-3">
                  {pkg.title}
                </h1>
                <p className="text-muted-text leading-relaxed mb-4">
                  {pkg.description}
                </p>
                {pkg.additionalInfo && (
                  <div className="p-4 rounded-xl bg-muted-bg/60 border border-border-theme text-sm">
                    <span className="font-semibold">Included Note: </span>
                    {pkg.additionalInfo}
                  </div>
                )}
              </div>
            </div>

            {/* Included Menu Items */}
            <div className="bg-surface border border-border-theme rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2.5 mb-5">
                <UtensilsCrossed className="w-5 h-5 text-gold" />
                <h2 className="text-xl font-bold">
                  Included Menu Items ({pkg.menuItems?.length || 0})
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(pkg.menuItems || []).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-border-theme bg-background flex gap-3"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-gold mb-0.5">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-semibold">{item.name}</h3>
                      {item.description && (
                        <p className="text-xs text-muted-text mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Catering Partner Info */}
            <div className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <Building2 className="w-5 h-5 text-gold" />
                <h2 className="text-lg font-bold">Catering Partner</h2>
              </div>
              <h3 className="text-base font-semibold">
                {pkg.manager?.businessName || pkg.businessName || pkg.managerName}
              </h3>
              {pkg.manager?.businessDescription && (
                <p className="text-sm text-muted-text mt-1 mb-3">
                  {pkg.manager.businessDescription}
                </p>
              )}
              <div className="flex flex-wrap gap-4 text-xs text-muted-text mt-2">
                {pkg.manager?.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gold" />
                    {pkg.manager.phone}
                  </span>
                )}
                {pkg.manager?.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    {pkg.manager.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Booking Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-surface border border-border-theme rounded-2xl p-6 sm:p-7 shadow-sm">
              <div className="pb-4 mb-5 border-b border-border-theme">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold mb-1">
                  Fixed Price Per Person
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold">
                    {formatBDT(pkg.pricePerPerson)}
                  </span>
                  <span className="text-sm text-muted-text">/ guest</span>
                </div>
              </div>

              <form onSubmit={handleBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Event Location / Venue
                  </label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g., Sena Malancha, Dhaka"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Number of Guests (Min {pkg.minGuests})
                  </label>
                  <input
                    type="number"
                    required
                    min={pkg.minGuests}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Special Instructions (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Dietary notes, serving time, setup needs..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
                  />
                </div>

                {/* Live Estimate */}
                <div className="p-4 rounded-xl bg-muted-bg/70 border border-border-theme space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-text">
                    <span>
                      {formatBDT(pkg.pricePerPerson)} &times; {guestCount || 0}{" "}
                      guests
                    </span>
                    <span className="font-bold text-foreground">
                      {formatBDT(estimatedTotal)}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-text flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0" />
                    No payment today. Pay after the service is completed.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl font-semibold text-sm bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Book This Package
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <AIAssistantWidget />
    </div>
  );
}