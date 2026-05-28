import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LocationMiniMapProps {
  lat: number;
  lng: number;
  name?: string;
  height?: number | string;
  className?: string;
  zoom?: number;
  interactive?: boolean;
}

// Fix for default markers (Leaflet + Vite)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export function LocationMiniMap({
  lat,
  lng,
  name,
  height = 160,
  className = "",
  zoom = 14,
  interactive = true,
}: LocationMiniMapProps) {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const position = useMemo(() => L.latLng(lat, lng), [lat, lng]);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      zoomControl: false,
      attributionControl: false,
      dragging: interactive,
      scrollWheelZoom: false,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      tap: interactive,
    }).setView(position, zoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Ensure Leaflet stays underneath modal headers/overlays.
    // Leaflet panes use their own z-index, so we clamp them low.
    const clampPane = (paneName: keyof L.Panes, z: number) => {
      const pane = map.getPane(paneName as any);
      if (pane) pane.style.zIndex = String(z);
    };
    clampPane("mapPane", 0);
    clampPane("tilePane", 1);
    clampPane("overlayPane", 2);
    clampPane("shadowPane", 3);
    clampPane("markerPane", 4);
    clampPane("tooltipPane", 5);
    clampPane("popupPane", 6);

    mapRef.current = map;
    markerRef.current = L.marker(position).addTo(map);
    if (name) markerRef.current.bindPopup(name);

    // Dialog/portal rendering can cause zero-size on first paint
    setTimeout(() => map.invalidateSize(), 0);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(position, zoom);

    if (markerRef.current) {
      markerRef.current.setLatLng(position);
      if (name) markerRef.current.bindPopup(name);
    }

    setTimeout(() => map.invalidateSize(), 0);
  }, [position, zoom, name]);

  return (
    <div
      ref={mapElRef}
      className={`relative z-0 w-full rounded-xl overflow-hidden border border-border/60 bg-muted/20 ${className}`}
      style={{ height, zIndex: 0 }}
    />
  );
}

