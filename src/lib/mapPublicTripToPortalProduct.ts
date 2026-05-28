import type { Product, ProductItinerary, ProductStatus } from "@/types/product";
import { toTripDateKey } from "@/lib/tripCalendarDate";

function inclusiveDayCount(startIso: string, endIso: string): number {
  const s = new Date(startIso)
  const e = new Date(endIso)
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1
  const ms = e.getTime() - s.getTime()
  const days = Math.floor(ms / 86400000) + 1
  return Math.max(1, days)
}

function resolveTripCreatorUserId(raw: Record<string, unknown>): string | undefined {
  const creator = raw.creator
  if (creator && typeof creator === 'object') {
    const id = (creator as Record<string, unknown>).id
    if (typeof id === 'string' && id.trim()) return id.trim()
  }
  const direct = raw.createdBy ?? raw.created_by
  if (typeof direct === 'string' && direct.trim()) return direct.trim()
  return undefined
}

function resolveTripCreatorDisplayName(raw: Record<string, unknown>): string {
  const creator = raw.creator
  if (creator && typeof creator === "object") {
    const name = (creator as Record<string, unknown>).name
    if (typeof name === "string" && name.trim()) return name.trim()
  }
  const fallback = raw.createdByName ?? raw.created_by_name
  if (typeof fallback === "string" && fallback.trim()) return fallback.trim()
  return "Utilizador"
}

/** Alinha estado da viagem ao catálogo: concluído/cancelado não é reservável. */
function portalProductStatusFromTrip(raw: Record<string, unknown>): ProductStatus {
  const s = String(raw.status ?? "planning").toLowerCase()
  if (s === "completed" || s === "cancelled") return "inactive"
  return "active"
}

/**
 * Maps a trip row from `GET /public/trips` into a Product-shaped object for the portal / booking UI.
 */
export function mapPublicTripToPortalProduct(raw: Record<string, unknown>): Product {
  const creatorUserId = resolveTripCreatorUserId(raw)
  const creatorName = resolveTripCreatorDisplayName(raw)
  const route =
    raw.route && typeof raw.route === "object" ? (raw.route as Record<string, unknown>) : {}
  const origin = route.origin as { name?: string; lat?: number; lng?: number } | undefined
  const destination = route.destination as { name?: string; lat?: number; lng?: number } | undefined
  const itineraryRaw = Array.isArray(raw.itinerary) ? raw.itinerary : []
  const itinerary: ProductItinerary[] = itineraryRaw.slice(0, 24).map((item: unknown, idx: number) => {
    const it = (item && typeof item === "object" ? item : {}) as Record<string, unknown>
    return {
      day: Number(it.day ?? idx + 1),
      title: String(it.title ?? "Etapa"),
      description: String(it.description ?? ""),
    }
  })

  /** API pode enviar ISO, `yyyy-MM-dd` ou objeto (ex.: serialização de `DateTime`). */
  const startDate = toTripDateKey(raw.startDate ?? raw.start_date) ?? ""
  const endDate = toTripDateKey(raw.endDate ?? raw.end_date) ?? ""
  const routeLabel = [origin?.name, destination?.name].filter(Boolean).join(" → ")
  const baseDesc = String(raw.description ?? "").trim()
  const description =
    baseDesc ||
    (routeLabel
      ? `Roteiro público: ${routeLabel}.`
      : "Roteiro partilhado pela comunidade.")

  const price = Number(raw.totalBudget ?? raw.total_budget ?? raw.estimatedCost ?? raw.estimated_cost ?? 0)
  const travelers = Math.max(1, Number(raw.travelers ?? 4))
  const cover = raw.coverImage ?? raw.cover_image

  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? "Roteiro"),
    type: "package",
    description,
    price,
    availability: Math.max(8, price > 0 ? 24 : 12),
    status: portalProductStatusFromTrip(raw),
    supplier: `Criado por ${creatorName}`,
    coverImage: cover ? String(cover) : undefined,
    images: cover ? [String(cover)] : [],
    location:
      destination?.name !== undefined
        ? {
            name: destination.name,
            lat: Number(destination.lat ?? 0),
            lng: Number(destination.lng ?? 0),
          }
        : origin?.name !== undefined
          ? {
              name: origin.name,
              lat: Number(origin.lat ?? 0),
              lng: Number(origin.lng ?? 0),
            }
          : undefined,
    inclusions: [
      `Roteiro público criado por ${creatorName}`,
      "Consulte o itinerário sugerido e reserve as suas datas",
    ],
    exclusions: [],
    itinerary,
    variants: [],
    packageDetails: {
      numberOfDays: startDate && endDate ? inclusiveDayCount(startDate, endDate) : 1,
      destinations: [origin?.name, destination?.name].filter(Boolean) as string[],
      activityIds: [],
      pricingMode: "manual",
      packageItinerary: [],
      ...(startDate && endDate
        ? {
            startDate: `${startDate}T00:00`,
            endDate: `${endDate}T23:59`,
          }
        : {}),
    },
    groupMin: 1,
    groupMax: Math.max(travelers, 12),
    seasonalPrices: [],
    promotionalPrices: [],
    availabilityRules: [],
    createdAt: new Date(String(raw.createdAt ?? raw.created_at ?? Date.now())),
    updatedAt: new Date(String(raw.updatedAt ?? raw.updated_at ?? Date.now())),
    fromPublicTrip: true,
    publicTripCreatorUserId: creatorUserId,
  }
}
