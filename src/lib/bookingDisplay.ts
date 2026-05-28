import { format } from "date-fns";
import { pt } from "date-fns/locale";
import type { Booking } from "@/types/booking";
import type { Product } from "@/types/product";
import { bookingLocationCoordinates } from "@/lib/bookingLocation";
import { activityCatalogDateRange } from "@/lib/packageDateRange";
import {
  catalogDateTimeStringFromUnknown,
  formatCatalogDateTimeHuman,
  parseFlexibleLocalDateTime,
} from "@/lib/tripCalendarDate";

export type BookingDisplayItem = {
  id: string;
  productId: string;
  productName: string;
  productType: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  /** Texto para UI: data e hora (atividades usam `activityDetails` quando disponível). */
  startDateTimeDisplay: string;
  endDateTimeDisplay: string;
  guests: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  totalPrice: number;
  bookingDate: Date;
  confirmationCode: string;
  bookingNumber?: string;
  notes?: string;
  hasVoucher: boolean;
  hasTickets: boolean;
  hasItinerary: boolean;
};

function toDateSafe(v: unknown): Date {
  const d = v instanceof Date ? v : new Date(String(v ?? ""));
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export function formatBookingDateTimeDisplay(raw: unknown): string {
  const s = catalogDateTimeStringFromUnknown(raw);
  if (!s) return "—";
  const ms = parseFlexibleLocalDateTime(s);
  if (ms === null) return formatCatalogDateTimeHuman(s);
  return format(new Date(ms), "dd MMM yyyy, HH:mm", { locale: pt });
}

/** Início/fim com hora para atividades (`activityDetails`); senão deriva de `checkIn`/`checkOut`. */
export function bookingActivityDateTimeDisplays(
  product: Product | undefined,
  checkIn: string,
  checkOut: string
): { startDateTimeDisplay: string; endDateTimeDisplay: string } {
  if (product?.type === "activity") {
    const { start, end } = activityCatalogDateRange(product);
    return {
      startDateTimeDisplay: formatBookingDateTimeDisplay(start ?? checkIn),
      endDateTimeDisplay: formatBookingDateTimeDisplay(end ?? checkOut),
    };
  }
  return {
    startDateTimeDisplay: formatBookingDateTimeDisplay(checkIn),
    endDateTimeDisplay: formatBookingDateTimeDisplay(checkOut),
  };
}

export function mapBookingToDisplayItem(
  b: Booking,
  product?: Product
): BookingDisplayItem {
  const startDate = toDateSafe(b.checkIn);
  const endDate = toDateSafe(b.checkOut);
  const bookingDate = toDateSafe(b.createdAt ?? (b as { created_at?: unknown }).created_at);
  const { startDateTimeDisplay, endDateTimeDisplay } = bookingActivityDateTimeDisplays(
    product,
    String(b.checkIn ?? ""),
    String(b.checkOut ?? "")
  );

  const destination = bookingLocationCoordinates(b) ?? "—";

  const hasVoucher = b.status === "confirmed" || b.status === "completed";
  const hasTickets = b.productType === "flight" && hasVoucher;
  const hasItinerary = (b.productType === "package" || b.productType === "activity") && hasVoucher;

  return {
    id: b.id,
    productId: b.productId,
    productName: b.productName,
    productType: b.productType,
    destination,
    startDate,
    endDate,
    startDateTimeDisplay,
    endDateTimeDisplay,
    guests: Number(b.quantity ?? 1),
    status: b.status,
    totalPrice: Number(b.totalPrice ?? 0),
    bookingDate,
    confirmationCode: b.confirmationCode,
    bookingNumber: b.bookingNumber,
    notes: b.notes ?? "",
    hasVoucher,
    hasTickets,
    hasItinerary,
  };
}
