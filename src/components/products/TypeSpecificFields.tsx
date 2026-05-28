import { Plane, Hotel, MapPin, Car, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FlightDetails, HotelDetails, ActivityDetails, CarDetails, ProductLocation } from "@/types/product";
import { useState } from "react";
import { LocationPicker } from "./LocationPicker";
import { LocationSearchInput } from "./LocationSearchInput";

interface TypeSpecificFieldsProps {
  type: "flight" | "hotel" | "activity" | "car";
  flightDetails?: FlightDetails;
  onFlightDetailsChange?: (details: FlightDetails) => void;
  hotelDetails?: HotelDetails;
  onHotelDetailsChange?: (details: HotelDetails) => void;
  activityDetails?: ActivityDetails;
  onActivityDetailsChange?: (details: ActivityDetails) => void;
  carDetails?: CarDetails;
  onCarDetailsChange?: (details: CarDetails) => void;
}

export const TypeSpecificFields = ({
  type,
  flightDetails,
  onFlightDetailsChange,
  hotelDetails,
  onHotelDetailsChange,
  activityDetails,
  onActivityDetailsChange,
  carDetails,
  onCarDetailsChange,
}: TypeSpecificFieldsProps) => {
  const [newAmenity, setNewAmenity] = useState("");

  if (type === "flight") {
    const details = flightDetails || { originAirport: "", destinationAirport: "", airline: "", flightDuration: "" };
    const update = (field: keyof FlightDetails, value: unknown) =>
      onFlightDetailsChange?.({ ...details, [field]: value });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Plane className="w-5 h-5 text-accent" />
          <h3 className="text-sm font-semibold">Dados do Voo</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <LocationSearchInput
            label="Aeroporto Origem"
            placeholder="Ex: Aeroporto 4 de Fevereiro (LAD)"
            value={details.originAirport}
            location={details.originAirportLocation}
            onLocationSelect={(name, loc) => {
              onFlightDetailsChange?.({ ...details, originAirport: name, originAirportLocation: loc });
            }}
            onClear={() => {
              onFlightDetailsChange?.({ ...details, originAirport: "", originAirportLocation: undefined });
            }}
          />
          <LocationSearchInput
            label="Aeroporto Destino"
            placeholder="Ex: Aeroporto da Mukanka (SDD)"
            value={details.destinationAirport}
            location={details.destinationAirportLocation}
            onLocationSelect={(name, loc) => {
              onFlightDetailsChange?.({ ...details, destinationAirport: name, destinationAirportLocation: loc });
            }}
            onClear={() => {
              onFlightDetailsChange?.({ ...details, destinationAirport: "", destinationAirportLocation: undefined });
            }}
          />
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Companhia Aérea</label>
            <Input value={details.airline} onChange={(e) => update("airline", e.target.value)} placeholder="Ex: TAAG" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Duração</label>
            <Input value={details.flightDuration || ""} onChange={(e) => update("flightDuration", e.target.value)} placeholder="Ex: 1h 45min" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "hotel") {
    const details = hotelDetails || { starRating: 3, amenities: [], checkInTime: "", checkOutTime: "" };
    const update = (field: keyof HotelDetails, value: unknown) =>
      onHotelDetailsChange?.({ ...details, [field]: value });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Hotel className="w-5 h-5 text-success" />
          <h3 className="text-sm font-semibold">Comodidades do Hotel</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Classificação (Estrelas)</label>
            <Select value={String(details.starRating)} onValueChange={(v) => update("starRating", Number(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((n) => (
                  <SelectItem key={n} value={String(n)}>{n} {"⭐".repeat(n)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Check-in</label>
            <Input type="time" value={details.checkInTime || ""} onChange={(e) => update("checkInTime", e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Check-out</label>
            <Input type="time" value={details.checkOutTime || ""} onChange={(e) => update("checkOutTime", e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Comodidades</label>
          <div className="flex gap-2 mb-2">
            <Input
              value={newAmenity}
              onChange={(e) => setNewAmenity(e.target.value)}
              placeholder="Ex: Piscina, Spa, WiFi"
              onKeyDown={(e) => {
                if (e.key === "Enter" && newAmenity.trim()) {
                  e.preventDefault();
                  update("amenities", [...details.amenities, newAmenity.trim()]);
                  setNewAmenity("");
                }
              }}
            />
            <Button type="button" variant="outline" onClick={() => {
              if (newAmenity.trim()) {
                update("amenities", [...details.amenities, newAmenity.trim()]);
                setNewAmenity("");
              }
            }}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {details.amenities.map((item, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary text-sm rounded-full">
                {item}
                <button type="button" onClick={() => update("amenities", details.amenities.filter((_, idx) => idx !== i))}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "activity") {
    const details = activityDetails || {
      meetingPoint: "",
      duration: "",
      difficultyLevel: "easy" as const,
      startDate: "",
      endDate: "",
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-5 h-5 text-purple-600" />
          <h3 className="text-sm font-semibold">Ponto de Encontro & Detalhes</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs text-muted-foreground mb-1 block">Ponto de Encontro</label>
            <LocationPicker
              location={details.meetingPointLocation}
              searchHint={details.meetingPointLocation ? undefined : details.meetingPoint}
              placeholder="Ex: Hotel Epic Sana Luanda, Lobby"
              onLocationChange={(loc) => {
                if (!loc) {
                  onActivityDetailsChange?.({ ...details, meetingPoint: "", meetingPointLocation: undefined });
                  return;
                }
                const name = (loc.name ?? "").trim() || (loc.address?.split(",")[0] ?? "").trim();
                onActivityDetailsChange?.({
                  ...details,
                  meetingPoint: name || loc.address || "",
                  meetingPointLocation: loc,
                });
              }}
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Duração</label>
            <Input value={details.duration} onChange={(e) => onActivityDetailsChange?.({ ...details, duration: e.target.value })} placeholder="Ex: 4 horas" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Início (data e hora)</label>
            <Input
              type="datetime-local"
              required
              value={details.startDate}
              onChange={(e) => onActivityDetailsChange?.({ ...details, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Fim (data e hora)</label>
            <Input
              type="datetime-local"
              required
              value={details.endDate}
              onChange={(e) => onActivityDetailsChange?.({ ...details, endDate: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Nível de Dificuldade</label>
            <Select value={details.difficultyLevel || "easy"} onValueChange={(v) => onActivityDetailsChange?.({ ...details, difficultyLevel: v as "easy" | "moderate" | "hard" })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Fácil</SelectItem>
                <SelectItem value="moderate">Moderado</SelectItem>
                <SelectItem value="hard">Difícil</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    );
  }

  if (type === "car") {
    const details = carDetails || { pickupLocation: "", dropoffLocation: "", vehicleType: "" };

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Car className="w-5 h-5 text-warning" />
          <h3 className="text-sm font-semibold">Dados do Veículo</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <LocationSearchInput
            label="Local de Levantamento"
            placeholder="Ex: Aeroporto de Luanda"
            value={details.pickupLocation}
            location={details.pickupLocationCoords}
            onLocationSelect={(name, loc) => {
              onCarDetailsChange?.({ ...details, pickupLocation: name, pickupLocationCoords: loc });
            }}
            onClear={() => {
              onCarDetailsChange?.({ ...details, pickupLocation: "", pickupLocationCoords: undefined });
            }}
          />
          <LocationSearchInput
            label="Local de Devolução"
            placeholder="Ex: Aeroporto de Luanda"
            value={details.dropoffLocation}
            location={details.dropoffLocationCoords}
            onLocationSelect={(name, loc) => {
              onCarDetailsChange?.({ ...details, dropoffLocation: name, dropoffLocationCoords: loc });
            }}
            onClear={() => {
              onCarDetailsChange?.({ ...details, dropoffLocation: "", dropoffLocationCoords: undefined });
            }}
          />
          <div className="col-span-2">
            <label className="text-xs text-muted-foreground mb-1 block">Tipo de Veículo</label>
            <Input value={details.vehicleType} onChange={(e) => onCarDetailsChange?.({ ...details, vehicleType: e.target.value })} placeholder="Ex: SUV 4x4" />
          </div>
        </div>
      </div>
    );
  }

  return null;
};
