import AdminBookingsClient, { type AdminBookingFilters } from "./AdminBookingsClient";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const initialFilters: AdminBookingFilters = {
    search: firstValue(params.search),
    managerId: firstValue(params.managerId) || "all",
    bookingStatus: firstValue(params.bookingStatus) || "all",
    paymentStatus: firstValue(params.paymentStatus) || "all",
    dateFrom: firstValue(params.dateFrom),
    dateTo: firstValue(params.dateTo),
  };

  return <AdminBookingsClient initialFilters={initialFilters} />;
}
