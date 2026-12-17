"use client";

import { FormEvent, useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Category } from "@/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCategories();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name, description, image }),
      });
      toast.success("Category created!");
      setName("");
      setDescription("");
      setImage("");
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Create failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted.");
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Catering Categories</h1>
        <p className="text-sm text-muted-text mt-1">
          Create or manage event categories shown across CaterPro.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-surface border border-border-theme rounded-2xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <input
          required
          placeholder="Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm"
        />
        <input
          placeholder="Short Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm"
        />
        <input
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-gold" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div
              key={c._id}
              className="flex items-center justify-between gap-3 p-4 rounded-xl bg-surface border border-border-theme shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.name}
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{c.name}</p>
                  <p className="text-xs text-muted-text line-clamp-1">
                    {c.description}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(c._id)}
                className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}