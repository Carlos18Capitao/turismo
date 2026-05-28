export type TripVisibility = "private" | "public" | "shared";
export type TripStatus = "draft" | "planning" | "confirmed" | "in_progress" | "completed" | "cancelled";
export type ServiceType = "hotel" | "restaurant" | "activity" | "transport" | "car_rental";

export interface GeoPoint {
  lat: number;
  lng: number;
  name: string;
  address?: string;
  /** Optional photos for this stop (e.g. data URLs or hosted URLs), persisted in `route` JSON. */
  images?: string[];
}

export interface PartnerService {
  id: string;
  name: string;
  type: ServiceType;
  description: string;
  location: GeoPoint;
  priceRange: { min: number; max: number };
  rating: number;
  images: string[];
  amenities: string[];
  contactEmail?: string;
  contactPhone?: string;
  bookingUrl?: string;
  distanceFromRoute?: number; // in km
}

export interface ItineraryItem {
  id: string;
  day: number;
  order: number;
  type: "destination" | "service" | "activity" | "note";
  title: string;
  /** YYYY-MM-DDTHH:mm (hora local, p.ex. input `datetime-local`). */
  startDate: string;
  endDate: string;
  description?: string;
  location?: GeoPoint;
  startTime?: string;
  endTime?: string;
  duration?: number; // in minutes
  service?: PartnerService;
  cost?: number;
  isBooked: boolean;
  voucherUrl?: string;
}

export interface TripRoute {
  origin: GeoPoint;
  destination: GeoPoint;
  waypoints: GeoPoint[];
  totalDistance: number; // in km
  estimatedDuration: number; // in minutes
}

export interface CustomTrip {
  id: string;
  name: string;
  description?: string;
  visibility: TripVisibility;
  status: TripStatus;
  createdBy: string; // user id
  createdByName: string;
  route: TripRoute;
  itinerary: ItineraryItem[];
  startDate: string;
  endDate: string;
  totalBudget?: number;
  estimatedCost: number;
  currency: string;
  travelers: number;
  tags: string[];
  coverImage?: string;
  /** Só definido quando `visibility === "shared"`; imutável após criação. */
  sharedWithUserIds?: string[];
  sharedWithSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const serviceTypeLabels: Record<ServiceType, string> = {
  hotel: "Hotel",
  restaurant: "Restaurante",
  activity: "Atividade",
  transport: "Transporte",
  car_rental: "Rent-a-Car",
};

export const serviceTypeIcons: Record<ServiceType, string> = {
  hotel: "🏨",
  restaurant: "🍽️",
  activity: "🎯",
  transport: "🚌",
  car_rental: "🚗",
};

export const tripStatusConfig: Record<TripStatus, { label: string; color: string }> = {
  draft: { label: "Rascunho", color: "bg-muted text-muted-foreground" },
  planning: { label: "A Planear", color: "bg-blue-100 text-blue-700" },
  confirmed: { label: "Confirmado", color: "bg-success/10 text-success" },
  in_progress: { label: "Em Curso", color: "bg-primary/10 text-primary" },
  completed: { label: "Concluído", color: "bg-accent/10 text-accent" },
  cancelled: { label: "Cancelado", color: "bg-destructive/10 text-destructive" },
};

export const visibilityConfig: Record<TripVisibility, { label: string; icon: string }> = {
  private: { label: "Privado", icon: "🔒" },
  public: { label: "Público", icon: "🌍" },
  shared: { label: "Partilhado", icon: "👥" },
};
