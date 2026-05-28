// Geocode via backend proxy (OpenStreetMap Nominatim) — browser cannot call Nominatim directly (CORS).

import { apiFetch, ApiError } from "@/lib/apiClient";

export interface GeocodingResult {
  lat: number;
  lng: number;
  displayName: string;
}

type NominatimRow = {
  lat: string;
  lon: string;
  display_name: string;
};

function mapRows(results: NominatimRow[]): GeocodingResult[] {
  return results.map((r) => ({
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    displayName: r.display_name,
  }));
}

async function nominatimSearchViaApi(params: Record<string, string>): Promise<NominatimRow[]> {
  const sp = new URLSearchParams(params);
  try {
    return await apiFetch<NominatimRow[]>(
      `/geocode/search?${sp.toString()}`
    );
  } catch (e) {
    if (e instanceof ApiError && (e.status === 429 || e.status === 502 || e.status === 503)) {
      console.warn("[geocoding]", e.message);
    } else {
      console.error("[geocoding]", e);
    }
    return [];
  }
}

export const geocodeLocation = async (
  query: string,
  countryCode: string = "ao"
): Promise<GeocodingResult | null> => {
  try {
    const trimmed = query.trim();
    if (trimmed.length < 2) return null;

    const rows = await nominatimSearchViaApi({
      q: trimmed,
      countrycodes: countryCode.toLowerCase().slice(0, 2),
      limit: "1",
    });
    if (!rows.length) return null;

    const mapped = mapRows(rows);
    return mapped[0] ?? null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
};

export const searchLocations = async (
  query: string,
  countryCode: string = "ao",
  limit: number = 5
): Promise<GeocodingResult[]> => {
  if (query.length < 2) return [];

  try {
    const capped = Math.min(10, Math.max(1, Math.floor(limit)));
    const rows = await nominatimSearchViaApi({
      q: query.trim(),
      countrycodes: countryCode.toLowerCase().slice(0, 2),
      limit: String(capped),
    });
    return mapRows(rows);
  } catch (error) {
    console.error("Location search error:", error);
    return [];
  }
};
