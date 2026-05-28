import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { GeoPoint, PartnerService, serviceTypeIcons } from "@/types/trip";
import { formatCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface TripMapProps {
  origin?: GeoPoint;
  destination?: GeoPoint;
  waypoints?: GeoPoint[];
  services?: PartnerService[];
  /** Partner services already present in the itinerary — blocks duplicate adds from the map card. */
  addedPartnerServiceIds?: ReadonlySet<string>;
  onServiceClick?: (service: PartnerService) => void;
  onWaypointAdd?: (waypoint: GeoPoint, index: number) => void;
  onMapClick?: (lat: number, lng: number) => void;
  className?: string;
}

// Service type colors for map markers
const serviceTypeColors: Record<string, string> = {
  hotel: "#10b981", // success green
  restaurant: "#f59e0b", // warning amber
  activity: "#8b5cf6", // purple
  transport: "#3b82f6", // blue
  car_rental: "#ef4444", // red
};

export const TripMap = ({
  origin,
  destination,
  waypoints = [],
  services = [],
  addedPartnerServiceIds,
  onServiceClick,
  onWaypointAdd,
  onMapClick,
  className = "",
}: TripMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const [selectedService, setSelectedService] = useState<PartnerService | null>(null);
  const popupContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map centered on Angola (approximate center of the country)
    const map = L.map(mapRef.current).setView([-12.0, 17.5], 6);
    
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapInstanceRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    if (onMapClick) {
      map.on("click", (e) => {
        onMapClick(e.latlng.lat, e.latlng.lng);
        setSelectedService(null);
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update markers and route when props change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markers = markersRef.current;
    if (!map || !markers) return;

    // Clear existing markers
    markers.clearLayers();
    if (routeRef.current) {
      map.removeLayer(routeRef.current);
    }

    /** Polyline vertices: only trip origin, route waypoints, destination (never partner services). */
    const routePolylinePoints: L.LatLng[] = [];
    const allBoundsPoints: L.LatLng[] = [];

    // Add origin marker (z-index above partner pins so "A" stays visible)
    if (origin) {
      const originIcon = L.divIcon({
        className: "custom-marker",
        html: `<div class="w-8 h-8 bg-success rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white">A</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker([origin.lat, origin.lng], { icon: originIcon, zIndexOffset: 2500 })
        .bindPopup(`<b>Origem:</b> ${origin.name}`)
        .addTo(markers);
      const o = L.latLng(origin.lat, origin.lng);
      routePolylinePoints.push(o);
      allBoundsPoints.push(o);
    }

    // Add waypoints
    waypoints.forEach((wp, index) => {
      const wpIcon = L.divIcon({
        className: "custom-marker",
        html: `<div class="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white">${index + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([wp.lat, wp.lng], { icon: wpIcon, zIndexOffset: 2000 })
        .bindPopup(`
          <div class="min-w-[220px]">
            <div class="font-semibold text-foreground">Paragem ${index + 1}: ${wp.name}</div>
            <div class="text-xs text-muted-foreground mt-1">${
              wp.images?.length
                ? wp.images.length + " foto(s) anexada(s). Gira-as no painel «Paragens e fotos» abaixo do mapa."
                : "Adicione fotos no painel «Paragens e fotos» abaixo do mapa."
            }</div>
            <div class="text-xs text-muted-foreground mt-1">Clique em baixo para inserir no itinerário.</div>
            <button
              type="button"
              data-action="add-waypoint"
              data-index="${index}"
              class="mt-3 w-full h-9 px-3 rounded-md bg-primary text-primary-foreground text-sm font-medium"
            >
              Adicionar ao itinerário
            </button>
          </div>
        `)
        .addTo(markers);

      if (onWaypointAdd) {
        marker.on("popupopen", () => {
          const popupEl = marker.getPopup()?.getElement();
          const btn = popupEl?.querySelector<HTMLButtonElement>(
            `button[data-action="add-waypoint"][data-index="${index}"]`
          );
          if (!btn) return;
          btn.onclick = () => onWaypointAdd(wp, index);
        });
      }

      const p = L.latLng(wp.lat, wp.lng);
      routePolylinePoints.push(p);
      allBoundsPoints.push(p);
    });

    // Add destination marker
    if (destination) {
      const destIcon = L.divIcon({
        className: "custom-marker",
        html: `<div class="w-8 h-8 bg-destructive rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white">B</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      L.marker([destination.lat, destination.lng], { icon: destIcon, zIndexOffset: 2500 })
        .bindPopup(`<b>Destino:</b> ${destination.name}`)
        .addTo(markers);
      const d = L.latLng(destination.lat, destination.lng);
      routePolylinePoints.push(d);
      allBoundsPoints.push(d);
    }

    // Add service markers with custom pins
    services.forEach((service) => {
      const color = serviceTypeColors[service.type] || "#6b7280";
      const icon = serviceTypeIcons[service.type] || "📍";
      
      const serviceIcon = L.divIcon({
        className: "custom-marker service-marker",
        html: `
          <div class="relative group cursor-pointer">
            <div 
              class="w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 border-white transition-transform hover:scale-110"
              style="background-color: ${color}"
            >
              <span class="text-lg">${icon}</span>
            </div>
            ${service.distanceFromRoute !== undefined ? `
              <div class="absolute -bottom-1 -right-1 bg-card text-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow border border-border">
                ${service.distanceFromRoute}km
              </div>
            ` : ''}
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      const marker = L.marker([service.location.lat, service.location.lng], {
        icon: serviceIcon,
        zIndexOffset: 400,
      }).addTo(markers);

      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedService(service);
      });
    });

    // Draw route line (strictly origin → waypoints → destination)
    if (routePolylinePoints.length > 1) {
      routeRef.current = L.polyline(routePolylinePoints, {
        color: "hsl(var(--primary))",
        weight: 4,
        opacity: 0.7,
        dashArray: "10, 10",
      }).addTo(map);
    }

    // Fit bounds if we have points
    if (allBoundsPoints.length > 0) {
      const bounds = L.latLngBounds(allBoundsPoints);
      // Add service locations to bounds
      services.forEach((s) => bounds.extend([s.location.lat, s.location.lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [origin, destination, waypoints, services, onServiceClick, onWaypointAdd]);

  const handleAddService = () => {
    if (selectedService && onServiceClick) {
      if (addedPartnerServiceIds?.has(selectedService.id)) return;
      onServiceClick(selectedService);
      setSelectedService(null);
    }
  };

  const selectedAlreadyAdded = selectedService && addedPartnerServiceIds?.has(selectedService.id);

  return (
    <div className="relative w-full h-full">
      <div 
        ref={mapRef} 
        className={`w-full h-full min-h-[400px] rounded-lg overflow-hidden ${className}`}
        style={{ zIndex: 0 }}
      />

      {/* Floating card for selected service */}
      {selectedService && (
        <div 
          className="absolute bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-card rounded-xl shadow-xl border border-border p-4 z-[1000] animate-slide-up"
        >
          <button
            onClick={() => setSelectedService(null)}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-muted-foreground"
          >
            ×
          </button>
          
          <div className="flex items-start gap-3">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
              style={{ backgroundColor: serviceTypeColors[selectedService.type] + "20" }}
            >
              {serviceTypeIcons[selectedService.type]}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-foreground truncate">{selectedService.name}</h4>
              <p className="text-xs text-muted-foreground mt-0.5">{selectedService.location.name}</p>
              {selectedService.distanceFromRoute !== undefined && (
                <span className="inline-flex items-center gap-1 text-xs text-primary mt-1">
                  📍 {selectedService.distanceFromRoute} km da rota
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
            {selectedService.description}
          </p>

          <div className="flex items-center justify-between mt-4">
            <div>
              <p className="text-xs text-muted-foreground">Preço</p>
              <p className="font-bold text-foreground">
                {formatCurrency(selectedService.priceRange.min)}
                {selectedService.priceRange.max > selectedService.priceRange.min && (
                  <span className="text-muted-foreground font-normal">
                    {" "}- {formatCurrency(selectedService.priceRange.max)}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span>⭐</span>
              <span className="font-medium">{selectedService.rating.toFixed(1)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddService}
            disabled={!!selectedAlreadyAdded}
            className={cn(
              "w-full mt-4 h-10 rounded-lg font-medium text-sm transition-colors",
              selectedAlreadyAdded
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            )}
          >
            {selectedAlreadyAdded ? "Já está no roteiro" : "Adicionar ao Itinerário"}
          </button>
        </div>
      )}
    </div>
  );
};
