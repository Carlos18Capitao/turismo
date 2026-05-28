import { CustomTrip, ItineraryItem, PartnerService, GeoPoint } from "@/types/trip";
import { Product } from "@/types/product";
import { convertProductsToServices } from "@/lib/productToService";
import { filterServicesNearRoute, calculateRouteDistance } from "@/lib/geoUtils";
import { normalizeItineraryItemDates, normalizeTripItineraryDates } from "@/lib/tripItineraryDates";

const DEFAULT_ROUTE_RADIUS_KM = 5;

export const tripService = {
  create(trip: Omit<CustomTrip, "id" | "createdAt" | "updatedAt">): CustomTrip {
    return { ...trip, id: crypto.randomUUID(), createdAt: new Date(), updatedAt: new Date() };
  },

  update(trips: CustomTrip[], id: string, updates: Partial<CustomTrip>): CustomTrip[] {
    return trips.map((t) => {
      if (t.id !== id) return t;
      const merged: CustomTrip = { ...t, ...updates, updatedAt: new Date() };
      if (updates.startDate !== undefined || updates.endDate !== undefined) {
        merged.itinerary = normalizeTripItineraryDates(merged.itinerary, merged.startDate, merged.endDate);
      }
      return merged;
    });
  },

  remove(trips: CustomTrip[], id: string): CustomTrip[] {
    return trips.filter((t) => t.id !== id);
  },

  findById(trips: CustomTrip[], id: string): CustomTrip | undefined {
    return trips.find((t) => t.id === id);
  },

  getByUser(trips: CustomTrip[], userId: string): CustomTrip[] {
    return trips.filter((t) => t.createdBy === userId);
  },

  // Itinerary
  addItem(trips: CustomTrip[], tripId: string, item: Omit<ItineraryItem, "id">): { trips: CustomTrip[]; item: ItineraryItem } {
    const trip = trips.find((x) => x.id === tripId);
    const normalized = trip
      ? normalizeItineraryItemDates({ ...item } as ItineraryItem, trip.startDate, trip.endDate)
      : ({ ...item } as ItineraryItem);
    const newItem: ItineraryItem = { ...normalized, id: crypto.randomUUID() };
    const updated = trips.map((t) =>
      t.id === tripId ? { ...t, itinerary: [...t.itinerary, newItem], updatedAt: new Date() } : t
    );
    return { trips: updated, item: newItem };
  },

  updateItem(trips: CustomTrip[], tripId: string, itemId: string, updates: Partial<ItineraryItem>): CustomTrip[] {
    return trips.map((t) =>
      t.id === tripId
        ? { ...t, itinerary: t.itinerary.map((i) => (i.id === itemId ? { ...i, ...updates } : i)), updatedAt: new Date() }
        : t
    );
  },

  removeItem(trips: CustomTrip[], tripId: string, itemId: string): CustomTrip[] {
    return trips.map((t) =>
      t.id === tripId
        ? { ...t, itinerary: t.itinerary.filter((i) => i.id !== itemId), updatedAt: new Date() }
        : t
    );
  },

  reorderItinerary(trips: CustomTrip[], tripId: string, newItinerary: ItineraryItem[]): CustomTrip[] {
    return trips.map((t) => {
      if (t.id !== tripId) return t;
      const itinerary = normalizeTripItineraryDates(newItinerary, t.startDate, t.endDate);
      return { ...t, itinerary, updatedAt: new Date() };
    });
  },

  // Geo
  convertProductsToServices(products: Product[]): PartnerService[] {
    return convertProductsToServices(products);
  },

  findServicesNearRoute(services: PartnerService[], routePoints: GeoPoint[], radiusKm = DEFAULT_ROUTE_RADIUS_KM): PartnerService[] {
    if (routePoints.length === 0) return services;
    return filterServicesNearRoute(services, routePoints, radiusKm);
  },

  getRouteDistance(routePoints: GeoPoint[]): number {
    return calculateRouteDistance(routePoints);
  },
};
