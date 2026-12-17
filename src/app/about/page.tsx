import Link from "next/link";
import { ShieldCheck, Sparkles, Handshake, Clock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistantWidget from "@/components/AIAssistantWidget";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Partners Only",
    desc: "Every Catering Manager account is approved by the CaterPro Admin team for quality and reliability.",
  },
  {
    icon: Handshake,
    title: "Fixed & Transparent Pricing",
    desc: "Clear per-person pricing with zero hidden fees, quotes, or stressful negotiations.",
  },
  {
    icon: Clock,
    title: "Pay After Service Completion",
    desc: "Customers pay the full amount online via SSLCommerz only after the event is marked Completed.",
  },
  {
    icon: Sparkles,
    title: "AI-Guided Planning",
    desc: "CaterPro Assistant helps guests match real packages directly to their budget and headcount.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="bg-forest text-ivory py-16 md:py-24 px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold mb-3">
              About CaterPro
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold mb-5">
              Simplifying Event Catering Across Bangladesh
            </h1>
            <p className="text-sage text-base sm:text-lg leading-relaxed">
              CaterPro replaces scattered phone calls and unclear quotations with one organized platform where customers and catering professionals collaborate with confidence.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-surface border border-border-theme shadow-sm"
              >
                <item.icon className="w-6 h-6 text-gold mb-3" />
                <h2 className="text-lg font-semibold mb-2">{item.title}</h2>
                <p className="text-sm text-muted-text leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              href="/packages"
              className="inline-flex px-6 py-3 rounded-xl font-semibold text-sm bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 transition"
            >
              Explore Catering Services
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <AIAssistantWidget />
    </div>
  );
}