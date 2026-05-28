import * as turf from "@turf/turf";
import { CustomTrip, GeoPoint, PartnerService } from "@/types/trip";
import { nearestRouteVertexIndex } from "@/lib/geoUtils";
import { AngolaProvinceId, inferProvinceId, provinceLabelPt } from "@/lib/angolaProvinceInference";

function distanceKm(a: GeoPoint, b: GeoPoint): number {
  return turf.distance(turf.point([a.lng, a.lat]), turf.point([b.lng, b.lat]), { units: "kilometers" });
}

function pickRouteAnchorIndex(
  serviceLoc: GeoPoint,
  routePoints: GeoPoint[],
  serviceProvince: AngolaProvinceId | null
): number {
  if (routePoints.length === 0) return 0;
  if (!serviceProvince) {
    return nearestRouteVertexIndex(serviceLoc, routePoints);
  }
  const candidates: number[] = [];
  routePoints.forEach((rp, i) => {
    if (inferProvinceId(rp) === serviceProvince) candidates.push(i);
  });
  if (candidates.length === 0) {
    return nearestRouteVertexIndex(serviceLoc, routePoints);
  }
  let bestI = candidates[0];
  let bestD = Infinity;
  for (const i of candidates) {
    const d = distanceKm(serviceLoc, routePoints[i]);
    if (d < bestD) {
      bestD = d;
      bestI = i;
    }
  }
  return bestI;
}

function destinationDaysForRouteIndex(trip: CustomTrip, routePoints: GeoPoint[], routeIndex: number): number[] {
  return trip.itinerary
    .filter((i) => i.type === "destination" && i.location)
    .filter((i) => nearestRouteVertexIndex(i.location!, routePoints) === routeIndex)
    .map((i) => i.day);
}

/**
 * Picks the itinerary day for a partner service so it groups with stops in the same province / route leg,
 * instead of blindly using the currently selected day.
 */
export function resolveDayForPartnerService(
  service: PartnerService,
  trip: CustomTrip,
  routePoints: GeoPoint[]
): number {
  if (routePoints.length === 0) return 1;

  const existingDays = [...new Set(trip.itinerary.map((i) => i.day))].sort((a, b) => a - b);
  const defaultDay = existingDays[0] ?? 1;

  const svcProv = inferProvinceId(service.location);

  if (svcProv) {
    const sameProvDestDays = trip.itinerary
      .filter((i) => i.type === "destination" && i.location && inferProvinceId(i.location) === svcProv)
      .map((i) => i.day);
    if (sameProvDestDays.length) return Math.min(...sameProvDestDays);
  }

  const targetIdx = pickRouteAnchorIndex(service.location, routePoints, svcProv);

  const directDays = destinationDaysForRouteIndex(trip, routePoints, targetIdx);
  if (directDays.length) return Math.min(...directDays);

  if (targetIdx === 0) return 1;

  if (targetIdx === routePoints.length - 1) {
    return existingDays.length ? Math.max(...existingDays) : 1;
  }

  for (let delta = 1; delta < routePoints.length; delta++) {
    const down = targetIdx - delta;
    if (down >= 0) {
      const days = destinationDaysForRouteIndex(trip, routePoints, down);
      if (days.length) return Math.min(...days);
    }
    const up = targetIdx + delta;
    if (up < routePoints.length) {
      const days = destinationDaysForRouteIndex(trip, routePoints, up);
      if (days.length) return Math.min(...days);
    }
  }

  return defaultDay;
}

export function partnerServiceDayExplanation(
  service: PartnerService,
  chosenDay: number
): string {
  const p = inferProvinceId(service.location);
  if (p) {
    return `${service.name} foi associado ao Dia ${chosenDay} (${provinceLabelPt(p)}).`;
  }
  return `${service.name} foi associado ao Dia ${chosenDay} (paragem mais próxima na rota).`;
}
