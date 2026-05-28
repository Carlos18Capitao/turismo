import { toTripDateKey, parseFlexibleLocalDateTime, msToDateTimeLocalValue } from "@/lib/tripCalendarDate";
import type { ItineraryItem } from "@/types/trip";

/** Adiciona dias a uma data `YYYY-MM-DD` (calendário UTC). */
export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return dateKey;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const utc = Date.UTC(y, mo - 1, d + deltaDays);
  return new Date(utc).toISOString().slice(0, 10);
}

/** Dia do roteiro (1 = primeiro dia) → data de calendário a partir da data de início da viagem. */
export function calendarDateForTripDay(tripStartKey: string, day: number): string {
  const ts = toTripDateKey(tripStartKey) ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ts)) return "";
  return addDaysToDateKey(ts, Math.max(1, day) - 1);
}

/** Intervalo por defeito para um dia do roteiro (hora local). */
export function calendarDateTimeRangeForTripDay(tripStartKey: string, day: number): { startDate: string; endDate: string } {
  const dk = calendarDateForTripDay(tripStartKey, day);
  if (!dk) return { startDate: "", endDate: "" };
  return { startDate: `${dk}T00:00`, endDate: `${dk}T23:59` };
}

function expandDateOnlyToStart(s: string): string {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return `${t}T00:00`;
  return t;
}

function expandDateOnlyToEnd(s: string): string {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return `${t}T23:59`;
  return t;
}

/** Garante `startDate` / `endDate` como data-hora local (`YYYY-MM-DDTHH:mm`), alinhados ao dia e à viagem. */
export function normalizeItineraryItemDates(item: ItineraryItem, tripStart: string, tripEnd: string): ItineraryItem {
  const ts = toTripDateKey(tripStart) ?? "";
  const te = toTripDateKey(tripEnd) ?? "";

  let startRaw = expandDateOnlyToStart(item.startDate || "");
  let endRaw = expandDateOnlyToEnd(item.endDate || "");

  const tripLoMs = ts ? parseFlexibleLocalDateTime(`${ts}T00:00:00`) : null;
  const tripHiMs = te ? parseFlexibleLocalDateTime(`${te}T23:59:59`) : null;

  if (ts) {
    const { startDate: d0, endDate: d1 } = calendarDateTimeRangeForTripDay(ts, item.day);
    if (!startRaw || parseFlexibleLocalDateTime(startRaw) === null) startRaw = d0;
    if (!endRaw || parseFlexibleLocalDateTime(endRaw) === null) endRaw = d1;
  } else {
    if (!startRaw) startRaw = endRaw;
    if (!endRaw) endRaw = startRaw;
  }

  let startMs = parseFlexibleLocalDateTime(startRaw);
  let endMs = parseFlexibleLocalDateTime(endRaw);
  if (startMs === null) startMs = tripLoMs ?? 0;
  if (endMs === null) endMs = startMs;

  if (tripLoMs !== null) {
    if (startMs < tripLoMs) startMs = tripLoMs;
    if (endMs < tripLoMs) endMs = tripLoMs;
  }
  if (tripHiMs !== null) {
    if (endMs > tripHiMs) endMs = tripHiMs;
    if (startMs > tripHiMs) startMs = tripHiMs;
  }
  if (startMs > endMs) endMs = startMs;

  return {
    ...item,
    startDate: msToDateTimeLocalValue(startMs),
    endDate: msToDateTimeLocalValue(endMs),
  };
}

export function normalizeTripItineraryDates(itinerary: ItineraryItem[], tripStart: string, tripEnd: string): ItineraryItem[] {
  return itinerary.map((i) => normalizeItineraryItemDates(i, tripStart, tripEnd));
}
