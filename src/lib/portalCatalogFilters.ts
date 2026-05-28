import type { Product } from "@/types/product";
import { catalogDateTimeStringFromUnknown, parseFlexibleLocalDateTime } from "@/lib/tripCalendarDate";

function readActivityDetails(product: Product): Record<string, unknown> | null {
  const ad = product.activityDetails;
  if (!ad || typeof ad !== "object") return null;
  return ad as Record<string, unknown>;
}

function activityCatalogWindowMs(product: Product): { start: number; end: number } | null {
  const ad = readActivityDetails(product);
  if (!ad) return null;
  const startRaw = ad.startDate ?? ad.start_date;
  const endRaw = ad.endDate ?? ad.end_date;
  const startS = catalogDateTimeStringFromUnknown(startRaw);
  const endS = catalogDateTimeStringFromUnknown(endRaw);
  if (!startS || !endS) return null;
  const startMs = parseFlexibleLocalDateTime(startS);
  const endMs = parseFlexibleLocalDateTime(endS);
  if (startMs === null || endMs === null) return null;
  if (startMs > endMs) return null;
  return { start: startMs, end: endMs };
}

function publicTripPackageWindowMs(product: Product): { start: number; end: number } | null {
  const pd = product.packageDetails;
  if (!pd) return null;
  const startS = catalogDateTimeStringFromUnknown(pd.startDate);
  const endS = catalogDateTimeStringFromUnknown(pd.endDate);
  if (!startS || !endS) return null;
  const startMs = parseFlexibleLocalDateTime(startS);
  const endMs = parseFlexibleLocalDateTime(endS);
  if (startMs === null || endMs === null) return null;
  if (startMs > endMs) return null;
  return { start: startMs, end: endMs };
}

/** Pacotes do catálogo (não roteiro público): só `packageDetails.endDate` quando existir. */
function packageCatalogEndMsIfAny(product: Product): number | null {
  const pd = product.packageDetails;
  if (!pd) return null;
  const endS = catalogDateTimeStringFromUnknown(pd.endDate);
  if (!endS) return null;
  return parseFlexibleLocalDateTime(endS);
}

/** Reserva / listagem: visível até passar o fim; `startDate` pode ser no futuro (reserva antecipada). */
function isCatalogBookingStillOpen(nowMs: number, endMs: number): boolean {
  return nowMs <= endMs;
}

/** Atividade: `agora >= startDate` (“Disponível de”). */
export function isActivityCatalogStarted(product: Product, nowMs: number = Date.now()): boolean {
  if (String(product.type ?? "").toLowerCase() !== "activity") return false;
  const win = activityCatalogWindowMs(product);
  if (!win) return false;
  return nowMs >= win.start;
}

/**
 * Atividades e roteiros públicos: só `active`, com `startDate`/`endDate` coerentes,
 * e só enquanto `agora ≤ fim` (catálogo ainda aberto). Antes do `startDate` continua elegível.
 * Pacotes do catálogo com `packageDetails.endDate` também só enquanto `agora ≤ fim`.
 */
export function isProductVisibleInBookingEngine(product: Product, nowMs: number = Date.now()): boolean {
  const type = String(product.type ?? "").toLowerCase();
  if (type === "activity") {
    if (product.status !== "active") return false;
    const win = activityCatalogWindowMs(product);
    if (!win) return false;
    return isCatalogBookingStillOpen(nowMs, win.end);
  }
  if (product.fromPublicTrip === true) {
    if (product.status !== "active") return false;
    const win = publicTripPackageWindowMs(product);
    if (!win) return false;
    return isCatalogBookingStillOpen(nowMs, win.end);
  }
  if (type === "package") {
    if (product.status !== "active") return false;
    const endMs = packageCatalogEndMsIfAny(product);
    if (endMs === null) return true;
    return isCatalogBookingStillOpen(nowMs, endMs);
  }
  return true;
}

/** Botão “Reservar”: visível no catálogo mas bloqueado após o início da atividade. */
export function isProductBookableInBookingEngine(product: Product, nowMs: number = Date.now()): boolean {
  if (!isProductVisibleInBookingEngine(product, nowMs)) return false;
  if (isActivityCatalogStarted(product, nowMs)) return false;
  return true;
}
