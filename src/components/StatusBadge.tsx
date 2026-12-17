"use client";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  preparation: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200",
  in_progress: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  completed: "bg-forest/15 text-forest dark:bg-sage/20 dark:text-ivory",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  unpaid: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  failed: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  cancelled: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  rejected: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  refunded: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200",
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  inactive: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
};

const LABELS: Record<string, string> = {
  in_progress: "In Progress",
};

export default function StatusBadge({ status }: { status: string }) {
  const key = (status || "pending").toLowerCase();
  const style = STATUS_STYLES[key] || "bg-muted-bg text-muted-text";
  const label = LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${style}`}
    >
      {label}
    </span>
  );
}