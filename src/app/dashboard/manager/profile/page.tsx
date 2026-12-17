"use client";

import { FormEvent, useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { UserProfile } from "@/types";

export default function ManagerProfilePage() {
  const { refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessImage, setBusinessImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ success: boolean; data: UserProfile }>("/api/profile")
      .then((res) => {
        const d = res.data;
        setName(d.name || "");
        setPhone(d.phone || "");
        setAddress(d.address || "");
        setImage(d.image || "");
        setBusinessName(d.businessName || "");
        setBusinessDescription(d.businessDescription || "");
        setBusinessImage(d.businessImage || "");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          phone,
          address,
          image,
          businessName,
          businessDescription,
          businessImage,
        }),
      });
      await refreshUser();
      toast.success("Business profile updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-7 h-7 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Business &amp; Manager Profile</h1>
        <p className="text-sm text-muted-text mt-1">
          Keep your catering business details up to date for customers.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Manager Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Business Name</label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contact Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Business Description
          </label>
          <textarea
            rows={3}
            value={businessDescription}
            onChange={(e) => setBusinessDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Personal Image URL
          </label>
          <input
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Business Logo/Banner URL
          </label>
          <input
            type="url"
            value={businessImage}
            onChange={(e) => setBusinessImage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Profile
        </button>
      </form>
    </div>
  );
}