import * as turf from "@turf/turf";
import { GeoPoint, PartnerService } from "@/types/trip";

/**
 * Calculate the distance from a point to the nearest point on the route
 * @param point - The point to check
 * @param routeCoords - Array of [lng, lat] coordinates forming the route
 * @returns Distance in kilometers
 */
export const distanceToRoute = (
  point: GeoPoint,
  routeCoords: [number, number][]
): number => {
  if (routeCoords.length < 2) {
    // If only one point, calculate direct distance
    if (routeCoords.length === 1) {
      const from = turf.point([point.lng, point.lat]);
      const to = turf.point(routeCoords[0]);
      return turf.distance(from, to, { units: "kilometers" });
    }
    return Infinity;
  }

  // Create a line from the route coordinates
  const routeLine = turf.lineString(routeCoords);
  const servicePoint = turf.point([point.lng, point.lat]);

  // Find the nearest point on the route to this service
  const nearestPoint = turf.nearestPointOnLine(routeLine, servicePoint, {
    units: "kilometers",
  });

  // Calculate distance from service to the nearest point on route
  return nearestPoint.properties.dist || Infinity;
};

/**
 * Filter services that are within a certain radius of the route
 * @param services - Array of partner services to filter
 * @param routePoints - Array of GeoPoints forming the route (origin, waypoints, destination)
 * @param radiusKm - Maximum distance from route in kilometers (default: 5km)
 * @returns Filtered services with distance information
 */
export const filterServicesNearRoute = (
  services: PartnerService[],
  routePoints: GeoPoint[],
  radiusKm: number = 5
): PartnerService[] => {
  if (routePoints.length === 0) return [];

  // Convert route points to [lng, lat] format for Turf.js
  const routeCoords: [number, number][] = routePoints.map((p) => [p.lng, p.lat]);

  return services
    .map((service) => {
      const distance = distanceToRoute(service.location, routeCoords);
      return {
        ...service,
        distanceFromRoute: Math.round(distance * 10) / 10, // Round to 1 decimal
      };
    })
    .filter((service) => service.distanceFromRoute <= radiusKm)
    .sort((a, b) => (a.distanceFromRoute || 0) - (b.distanceFromRoute || 0));
};

/**
 * Get the bounding box for a set of points with optional padding
 * @param points - Array of GeoPoints
 * @param paddingKm - Padding to add around the bounds in km
 * @returns Bounding box [minLng, minLat, maxLng, maxLat]
 */
export const getRouteBounds = (
  points: GeoPoint[],
  paddingKm: number = 10
): [number, number, number, number] | null => {
  if (points.length === 0) return null;

  const coordinates = points.map((p) => [p.lng, p.lat] as [number, number]);
  const multiPoint = turf.multiPoint(coordinates);
  const bbox = turf.bbox(multiPoint);

  // Add padding using buffer
  const buffered = turf.buffer(turf.bboxPolygon(bbox), paddingKm, {
    units: "kilometers",
  });

  return buffered ? turf.bbox(buffered) as [number, number, number, number] : bbox as [number, number, number, number];
};

/**
 * Calculate the total distance of a route
 * @param routePoints - Array of GeoPoints forming the route
 * @returns Total distance in kilometers
 */
export const calculateRouteDistance = (routePoints: GeoPoint[]): number => {
  if (routePoints.length < 2) return 0;

  const routeCoords: [number, number][] = routePoints.map((p) => [p.lng, p.lat]);
  const routeLine = turf.lineString(routeCoords);

  return Math.round(turf.length(routeLine, { units: "kilometers" }) * 10) / 10;
};

/**
 * Check if a point is within the route buffer zone
 * @param point - The point to check
 * @param routePoints - Array of GeoPoints forming the route
 * @param radiusKm - Buffer radius in kilometers
 * @returns boolean
 */
export const isPointNearRoute = (
  point: GeoPoint,
  routePoints: GeoPoint[],
  radiusKm: number = 5
): boolean => {
  if (routePoints.length === 0) return false;

  const routeCoords: [number, number][] = routePoints.map((p) => [p.lng, p.lat]);
  const distance = distanceToRoute(point, routeCoords);

  return distance <= radiusKm;
};

/** True when two points refer to the same paragem (name + coordinates). */
export function geoPointsMatch(a: { lat: number; lng: number; name: string }, b: { lat: number; lng: number; name: string }) {
  return (
    a.name === b.name &&
    Math.abs(a.lat - b.lat) < 1e-4 &&
    Math.abs(a.lng - b.lng) < 1e-4
  );
}

/** Index of the route vertex (origin, waypoint, or destination) closest to the point. */
export const nearestRouteVertexIndex = (point: GeoPoint, routePoints: GeoPoint[]): number => {
  if (routePoints.length === 0) return 0;
  let best = 0;
  let bestD = Infinity;
  routePoints.forEach((rp, i) => {
    const from = turf.point([point.lng, point.lat]);
    const to = turf.point([rp.lng, rp.lat]);
    const d = turf.distance(from, to, { units: "kilometers" });
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
};
