"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.info("Newsletter sign-up is not connected yet. Your email was not submitted.");
  };

  return (
    <footer className="bg-forest text-ivory border-t border-[#264e44]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <img
            src="/caterpro-navbar-dark.png"
            alt="CaterPro"
            className="h-10 w-auto object-contain"
          />
          <p className="text-sm text-sage leading-relaxed">
            A centralized catering service management platform connecting events with verified catering partners across Bangladesh.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {/* Facebook */}
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="p-2 rounded-lg bg-white/10 hover:bg-gold hover:text-forest transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.5-1.5h1.6V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.3v3H10v8h3.5z" />
              </svg>
            </a>
            {/* New X logo */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="p-2 rounded-lg bg-white/10 hover:bg-gold hover:text-forest transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            {/* Instagram */}
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="p-2 rounded-lg bg-white/10 hover:bg-gold hover:text-forest transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            {/* LinkedIn */}
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="p-2 rounded-lg bg-white/10 hover:bg-gold hover:text-forest transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.09 8.22C14.23 8.22 13.38 9.24 12.91 9.96V8.5H9.54C9.59 9.48 9.54 19.5 9.54 19.5H12.91V13.36C12.91 13.02 12.94 12.69 13.04 12.45C13.31 11.78 13.93 11.09 14.96 11.09C16.32 11.09 16.86 12.12 16.86 13.63V19.5H20.44V13.02Z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm text-sage">
            <li><Link href="/" className="hover:text-ivory transition">Home</Link></li>
            <li><Link href="/packages" className="hover:text-ivory transition">Catering Services</Link></li>
            <li><Link href="/about" className="hover:text-ivory transition">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-ivory transition">Contact</Link></li>
            <li><Link href="/login" className="hover:text-ivory transition">Login</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
            Contact Us
          </h4>
          <ul className="space-y-3 text-sm text-sage">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>House 42, Road 11, Banani, Dhaka-1213</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold shrink-0" />
              <span>+880 1711-000000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold shrink-0" />
              <span>hello@caterpro.com</span>
            </li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
            Newsletter
          </h4>
          <p className="text-sm text-sage mb-3">
            Receive seasonal menu highlights and verified catering partner offers.
          </p>
          <p className="text-xs text-sage/80 mb-3">Newsletter sign-up is currently unavailable.</p>
          <form onSubmit={handleSubscribe} className="space-y-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-ivory placeholder:text-sage/70 text-sm focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-gold text-forest font-semibold text-sm hover:opacity-90 transition cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-sage">
        &copy; {new Date().getFullYear()} CaterPro – Catering Service Management Platform. All rights reserved.
      </div>
    </footer>
  );
}
