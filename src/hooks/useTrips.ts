import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { CustomTrip, ItineraryItem, PartnerService, GeoPoint } from "@/types/trip";
import { mockTrips } from "@/data/trips";
import { tripService } from "@/services/tripService";
import { useProducts } from "@/hooks/useProducts";
import { toast } from "@/hooks/use-toast";
import { apiFetch, ApiError } from "@/lib/apiClient";
import { toTripDateKey, tripDateKeysAreValidOrder } from "@/lib/tripCalendarDate";
import { normalizeTripItineraryDates } from "@/lib/tripItineraryDates";

export const useTrips = () => {
  const [trips, setTrips] = useState<CustomTrip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState<boolean>(true);
  const [tripsLoadError, setTripsLoadError] = useState<string | null>(null);
  const { products } = useProducts();
  const tripsRef = useRef<CustomTrip[]>([]);
  const persistTimersRef = useRef<Record<string, number>>({});
  const lastPersistedAtRef = useRef<Record<string, number>>({});

  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  const mapBackendTrip = useCallback((input: unknown): CustomTrip => {
    const t = (input && typeof input === "object" ? (input as Record<string, unknown>) : {}) as Record<
      string,
      unknown
    >;

    const normalizeStringIdArray = (v: unknown): string[] | undefined => {
      if (!Array.isArray(v)) return undefined;
      const ids = v.filter((x): x is string => typeof x === "string" && x.length > 0);
      return ids.length ? ids : undefined;
    };

    const createdAt = new Date(String(t.createdAt ?? t.created_at ?? Date.now()));
    const updatedAt = new Date(String(t.updatedAt ?? t.updated_at ?? Date.now()));
    const routeRaw = (t.route && typeof t.route === "object" ? (t.route as Record<string, unknown>) : {}) as Record<
      string,
      unknown
    >;
    const itineraryRaw = (Array.isArray(t.itinerary) ? (t.itinerary as unknown[]) : []) as ItineraryItem[];
    const startDate = toTripDateKey(t.startDate ?? t.start_date) ?? "";
    const endDate = toTripDateKey(t.endDate ?? t.end_date) ?? "";
    const itinerary = normalizeTripItineraryDates(itineraryRaw, startDate, endDate);

    const normalizeGeoPoint = (v: unknown): GeoPoint | null => {
      if (!v || typeof v !== "object") return null;
      const r = v as Record<string, unknown>;
      if (
        typeof r.lat !== "number" ||
        typeof r.lng !== "number" ||
        typeof r.name !== "string" ||
        r.name.length === 0
      ) {
        return null;
      }
      const out: GeoPoint = { lat: r.lat, lng: r.lng, name: r.name };
      if (typeof r.address === "string" && r.address.trim()) out.address = r.address.trim();
      if (Array.isArray(r.images)) {
        const imgs = r.images.filter((x): x is string => typeof x === "string" && x.length > 0);
        if (imgs.length) out.images = imgs;
      }
      return out;
    };
    const defaultPoint: GeoPoint = { lat: 0, lng: 0, name: "—" };
    const origin = normalizeGeoPoint(routeRaw.origin) ?? defaultPoint;
    const destination = normalizeGeoPoint(routeRaw.destination) ?? defaultPoint;
    const waypoints = Array.isArray(routeRaw.waypoints)
      ? (routeRaw.waypoints as unknown[]).map(normalizeGeoPoint).filter((p): p is GeoPoint => p !== null)
      : [];

    return {
      id: String(t.id ?? ""),
      name: String(t.name ?? ""),
      description: t.description ?? undefined,
      visibility: (t.visibility ?? "private") as CustomTrip["visibility"],
      status: (t.status ?? "draft") as CustomTrip["status"],
      createdBy: String(t.createdBy ?? t.created_by ?? ""),
      createdByName: String(t.createdByName ?? t.created_by_name ?? ""),
      route: {
        origin,
        destination,
        waypoints,
        totalDistance: Number(routeRaw.totalDistance ?? 0),
        estimatedDuration: Number(routeRaw.estimatedDuration ?? 0),
      },
      itinerary,
      startDate,
      endDate,
      totalBudget: t.totalBudget ?? t.total_budget ?? undefined,
      estimatedCost: Number(t.estimatedCost ?? t.estimated_cost ?? 0),
      currency: String(t.currency ?? "EUR"),
      travelers: Number(t.travelers ?? 1),
      tags: (Array.isArray(t.tags) ? t.tags : []) as string[],
      coverImage: t.coverImage ?? t.cover_image ?? undefined,
      sharedWithUserIds: normalizeStringIdArray(t.sharedWithUserIds ?? t.shared_with_user_ids),
      sharedWithSummary:
        typeof t.sharedWithSummary === "string"
          ? t.sharedWithSummary
          : typeof t.shared_with_summary === "string"
            ? t.shared_with_summary
            : undefined,
      createdAt,
      updatedAt,
    };
  }, []);

  // Load persisted trips from backend (fallback to mock if backend isn't available)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          // No backend auth available (demo mode): keep UI usable with mocks.
          if (!cancelled) {
            setTrips(mockTrips);
            setTripsLoadError(null);
            setIsLoadingTrips(false);
          }
          return;
        }

        if (!cancelled) {
          setIsLoadingTrips(true);
          setTripsLoadError(null);
        }

        const res = await apiFetch<unknown>("/my/trips?perPage=200");
        const rows = Array.isArray(res) ? res : ((res as any)?.data ?? []);
        const mapped = (Array.isArray(rows) ? rows : []).map(mapBackendTrip);
        if (!cancelled) setTrips(mapped);
      } catch {
        if (!cancelled) {
          setTrips([]);
          setTripsLoadError("Não foi possível carregar roteiros do servidor.");
        }
      } finally {
        if (!cancelled) setIsLoadingTrips(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mapBackendTrip]);

  const partnerServices = useMemo<PartnerService[]>(
    () => tripService.convertProductsToServices(products),
    [products]
  );

  const createTrip = useCallback((trip: Omit<CustomTrip, "id" | "createdAt" | "updatedAt">) => {
    return (async () => {
      const created = await apiFetch<unknown>("/my/trips", {
        method: "POST",
        body: JSON.stringify(trip),
      });
      const newTrip = mapBackendTrip(created);
      setTrips((prev) => [...prev, newTrip]);
      toast({ title: "Roteiro criado", description: `"${newTrip.name}" foi criado com sucesso.` });
      return newTrip;
    })();
  }, [mapBackendTrip]);

  const persistTrip = useCallback(async (tripId: string) => {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    const trip = tripsRef.current.find((t) => t.id === tripId);
    if (!trip) return;

    try {
      const start = toTripDateKey(trip.startDate);
      const end = toTripDateKey(trip.endDate);
      const body: Record<string, unknown> = {
        route: trip.route,
        itinerary: trip.itinerary,
        estimatedCost: trip.estimatedCost,
        totalBudget: trip.totalBudget,
        travelers: trip.travelers,
        status: trip.status,
        tags: trip.tags,
        coverImage: trip.coverImage,
        name: trip.name,
        description: trip.description,
        currency: trip.currency,
      };
      if (tripDateKeysAreValidOrder(start, end)) {
        body.startDate = start;
        body.endDate = end;
      }

      const updated = await apiFetch<unknown>(`/my/trips/${tripId}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });

      const mapped = mapBackendTrip(updated);
      setTrips((prev) => prev.map((t) => (t.id === tripId ? mapped : t)));
      lastPersistedAtRef.current[tripId] = Date.now();
    } catch (err) {
      console.error("Failed to persist trip:", err);
      const apiMsg =
        err instanceof ApiError ? err.body?.message || err.message : null;
      toast({
        title: "Erro ao guardar alterações",
        description:
          apiMsg ||
          "Não foi possível guardar as alterações do roteiro no servidor.",
        variant: "destructive",
      });
    }
  }, [mapBackendTrip]);

  const schedulePersistTrip = useCallback(
    (tripId: string, delayMs = 900) => {
      const token = localStorage.getItem("access_token");
      if (!token) return;

      const timers = persistTimersRef.current;
      if (timers[tripId]) window.clearTimeout(timers[tripId]);

      timers[tripId] = window.setTimeout(() => {
        delete timers[tripId];
        void persistTrip(tripId);
      }, delayMs);
    },
    [persistTrip]
  );

  const updateTrip = useCallback((id: string, updates: Partial<CustomTrip>) => {
    setTrips((prev) => tripService.update(prev, id, updates));
    schedulePersistTrip(id);
  }, [schedulePersistTrip]);

  const deleteTrip = useCallback((id: string) => {
    setTrips((prev) => tripService.remove(prev, id));
    toast({ title: "Roteiro eliminado", description: "O roteiro foi removido." });
  }, []);

  const addItineraryItem = useCallback((tripId: string, item: Omit<ItineraryItem, "id">) => {
    let newItem: ItineraryItem | undefined;
    setTrips((prev) => {
      const result = tripService.addItem(prev, tripId, item);
      newItem = result.item;
      return result.trips;
    });
    schedulePersistTrip(tripId);
    return newItem!;
  }, [schedulePersistTrip]);

  const updateItineraryItem = useCallback((tripId: string, itemId: string, updates: Partial<ItineraryItem>) => {
    setTrips((prev) => tripService.updateItem(prev, tripId, itemId, updates));
    schedulePersistTrip(tripId);
  }, [schedulePersistTrip]);

  const removeItineraryItem = useCallback((tripId: string, itemId: string) => {
    setTrips((prev) => tripService.removeItem(prev, tripId, itemId));
    schedulePersistTrip(tripId);
  }, [schedulePersistTrip]);

  const reorderItinerary = useCallback((tripId: string, newItinerary: ItineraryItem[]) => {
    setTrips((prev) => tripService.reorderItinerary(prev, tripId, newItinerary));
    schedulePersistTrip(tripId);
  }, [schedulePersistTrip]);

  const findServicesNearRoute = useCallback(
    (routePoints: GeoPoint[], radiusKm?: number) => tripService.findServicesNearRoute(partnerServices, routePoints, radiusKm),
    [partnerServices]
  );

  const getRouteDistance = useCallback((routePoints: GeoPoint[]) => tripService.getRouteDistance(routePoints), []);
  const getTripById = useCallback((id: string) => tripService.findById(trips, id), [trips]);
  const getMyTrips = useCallback((userId: string) => tripService.getByUser(trips, userId), [trips]);

  return {
    trips,
    isLoadingTrips,
    tripsLoadError,
    partnerServices,
    createTrip, updateTrip, deleteTrip,
    addItineraryItem, updateItineraryItem, removeItineraryItem, reorderItinerary,
    findServicesNearRoute, getRouteDistance, getTripById, getMyTrips,
  };
};
