"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Loader2, UtensilsCrossed, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatBDT } from "@/lib/api";
import { CateringPackage, Category, MenuItem } from "@/types";

const FOOD_CATEGORIES = ["Main Course", "Appetizer", "Dessert", "Beverage"];

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState(500);
  const [minGuests, setMinGuests] = useState(30);
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: "m1", name: "", description: "", category: "Main Course", image: "" },
  ]);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiFetch<{ success: boolean; data: CateringPackage[] }>("/api/packages/my"),
      apiFetch<{ success: boolean; data: Category[] }>("/api/categories"),
    ])
      .then(([pkgRes, catRes]) => {
        setPackages(pkgRes.data || []);
        setCategories(catRes.data || []);
        if (!categoryId && catRes.data?.length) {
          setCategoryId(catRes.data[0]._id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCategoryId(categories[0]?._id || "");
    setImage("");
    setPricePerPerson(500);
    setMinGuests(30);
    setAdditionalInfo("");
    setIsAvailable(true);
    setMenuItems([
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        category: "Main Course",
        image: "",
      },
    ]);
  };

  const openEdit = (pkg: CateringPackage) => {
    setEditingId(pkg._id);
    setTitle(pkg.title);
    setDescription(pkg.description);
    setCategoryId(pkg.categoryId);
    setImage(pkg.image);
    setPricePerPerson(pkg.pricePerPerson);
    setMinGuests(pkg.minGuests);
    setAdditionalInfo(pkg.additionalInfo || "");
    setIsAvailable(pkg.isAvailable);
    setMenuItems(
      pkg.menuItems?.length
        ? pkg.menuItems
        : [
          {
            id: crypto.randomUUID(),
            name: "",
            description: "",
            category: "Main Course",
            image: "",
          },
        ]
    );
    setShowForm(true);
  };

  const addMenuItemRow = () => {
    setMenuItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        category: "Main Course",
        image: "",
      },
    ]);
  };

  const updateMenuItem = (
    idx: number,
    field: keyof MenuItem,
    value: string
  ) => {
    setMenuItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeMenuItem = (idx: number) => {
    if (menuItems.length <= 1) {
      toast.error("A package needs at least one menu item.");
      return;
    }
    setMenuItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedMenu = menuItems.filter((m) => m.name.trim());
    if (cleanedMenu.length === 0) {
      toast.error("Please enter at least one menu item name.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        image: image.trim(),
        pricePerPerson: Number(pricePerPerson),
        minGuests: Number(minGuests),
        additionalInfo: additionalInfo.trim(),
        isAvailable,
        menuItems: cleanedMenu,
      };

      if (editingId) {
        await apiFetch(`/api/packages/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Package updated successfully!");
      } else {
        await apiFetch("/api/packages", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Catering package created!");
      }
      setShowForm(false);
      resetForm();
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Delete this package? Packages with existing bookings are safely archived."
      )
    )
      return;
    try {
      const res = await apiFetch<{ message: string }>(`/api/packages/${id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Package removed.");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Catering Packages</h1>
          <p className="text-sm text-muted-text mt-1">
            Create and edit packages along with their embedded food menu items.
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Close Form" : "Create Package"}
        </button>
      </div>

      {/* Create / Edit Package Form with Embedded Menu */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-border-theme rounded-2xl p-6 shadow-sm space-y-5"
        >
          <h2 className="text-lg font-bold">
            {editingId ? "Edit Catering Package" : "New Catering Package"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Package Name
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Price Per Person (BDT)
              </label>
              <input
                type="number"
                required
                min={1}
                value={pricePerPerson}
                onChange={(e) => setPricePerPerson(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Minimum Guest Count
              </label>
              <input
                type="number"
                required
                min={1}
                value={minGuests}
                onChange={(e) => setMinGuests(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Package Image URL
              </label>
              <input
                type="url"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Package Description
              </label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Additional Information (optional)
              </label>
              <input
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Serving staff, setup requirements, etc."
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Embedded Menu Items */}
          <div className="pt-4 border-t border-border-theme space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <UtensilsCrossed className="w-4 h-4 text-gold" />
                Included Menu Items
              </div>
              <button
                type="button"
                onClick={addMenuItemRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Menu Item
              </button>
            </div>

            {menuItems.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-background border border-border-theme items-start"
              >
                <input
                  required
                  placeholder="Item Name"
                  value={item.name}
                  onChange={(e) => updateMenuItem(idx, "name", e.target.value)}
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
                />
                <select
                  value={item.category}
                  onChange={(e) =>
                    updateMenuItem(idx, "category", e.target.value)
                  }
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
                >
                  {FOOD_CATEGORIES.map((fc) => (
                    <option key={fc} value={fc}>
                      {fc}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Short description"
                  value={item.description}
                  onChange={(e) =>
                    updateMenuItem(idx, "description", e.target.value)
                  }
                  className="md:col-span-4 px-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
                />
                <input
                  placeholder="Image URL (optional)"
                  value={item.image || ""}
                  onChange={(e) => updateMenuItem(idx, "image", e.target.value)}
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-border-theme bg-surface text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeMenuItem(idx)}
                  className="md:col-span-1 p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            Package is currently available for booking
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingId ? "Update Package" : "Save Package"}
            </button>
          </div>
        </form>
      )}

      {/* Package List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-gold" />
        </div>
      ) : packages.length === 0 ? (
        <div className="bg-surface border border-border-theme rounded-2xl p-12 text-center text-muted-text text-sm">
          You haven&apos;t created any catering packages yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="flex flex-col bg-surface border border-border-theme rounded-xl overflow-hidden shadow-sm"
            >
              <img
                src={pkg.image}
                alt={pkg.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-gold">
                    {pkg.categoryName}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${pkg.isAvailable
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                      : "bg-stone-200 text-stone-700"
                      }`}
                  >
                    {pkg.isAvailable ? "Available" : "Hidden"}
                  </span>
                </div>
                <h3 className="font-semibold mb-1">{pkg.title}</h3>
                <p className="text-xs text-muted-text mb-3">
                  {formatBDT(pkg.pricePerPerson)}/person &bull; Min{" "}
                  {pkg.minGuests} guests &bull; {pkg.menuItems?.length || 0} menu
                  items
                </p>
                <div className="mt-auto flex gap-2 pt-3 border-t border-border-theme">
                  <button
                    onClick={() => openEdit(pkg)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-border-theme text-xs font-semibold hover:border-gold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(pkg._id)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}