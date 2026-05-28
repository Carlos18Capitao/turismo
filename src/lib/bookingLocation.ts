function parseLocationValue(location: unknown): Record<string, unknown> | null {
  if (location == null) return null;
  if (typeof location === "string") {
    const trimmed = location.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
    } catch {
      return null;
    }
    return null;
  }
  if (typeof location === "object") return location as Record<string, unknown>;
  return null;
}

/** Formata coordenadas para exibição em reservas (ex.: `-8.83830, 13.23440`). */
export function formatProductLocationCoordinates(location: unknown): string | null {
  const loc = parseLocationValue(location);
  if (!loc) return null;
  const lat = Number(loc.lat);
  const lng = Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

function readProductFromBooking(booking: Record<string, unknown>): { location?: unknown } | null {
  const product = booking.product ?? booking.Product;
  if (!product || typeof product !== "object") return null;
  return product as { location?: unknown };
}

/** Localização do produto associado à reserva (API com preload `product`). */
export function bookingLocationCoordinates(booking: {
  product?: { location?: unknown } | null;
}): string | null {
  const fromNested = formatProductLocationCoordinates(booking.product?.location);
  if (fromNested) return fromNested;

  const product = readProductFromBooking(booking as Record<string, unknown>);
  return formatProductLocationCoordinates(product?.location);
}
