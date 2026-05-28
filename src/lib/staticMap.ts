export interface StaticMapOptions {
  width?: number;
  height?: number;
  zoom?: number;
}

/**
 * Returns a static map image URL for a coordinate pair.
 * Uses a public OpenStreetMap static map endpoint (no API key).
 */
export function getStaticMapImageUrl(
  lat: number,
  lng: number,
  opts: StaticMapOptions = {}
): string {
  const width = opts.width ?? 640;
  const height = opts.height ?? 320;
  const zoom = opts.zoom ?? 14;

  // Provider: https://staticmap.openstreetmap.de/
  // Note: marker format is "lat,lon,color" (lon == lng)
  const params = new URLSearchParams({
    center: `${lat},${lng}`,
    zoom: String(zoom),
    size: `${width}x${height}`,
    maptype: "mapnik",
    markers: `${lat},${lng},red-pushpin`,
  });

  return `https://staticmap.openstreetmap.de/staticmap.php?${params.toString()}`;
}

