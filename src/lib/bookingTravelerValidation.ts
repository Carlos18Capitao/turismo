import type { Traveler } from "@/types/booking";

/** Matches backend `bookings_controller` requirements for each traveler row. */
export function isTravelerCompleteForApi(t: Traveler): boolean {
  return (
    !!t.firstName?.trim() &&
    !!t.lastName?.trim() &&
    !!t.email?.trim() &&
    !!t.phone?.trim() &&
    !!t.dateOfBirth?.trim() &&
    !!t.documentType &&
    !!t.documentNumber?.trim() &&
    !!t.nationality?.trim()
  );
}
