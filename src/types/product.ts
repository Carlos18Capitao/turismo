export type ProductType = "package" | "flight" | "hotel" | "car" | "activity";
export type ProductStatus = "active" | "inactive" | "draft";

export interface ProductVariant {
  id: string;
  name: string;
  description?: string;
  priceModifier: number; // +/- from base price
  availability: number;
  adultPrice?: number;
  childPrice?: number;
}

export interface ProductItinerary {
  day: number;
  title: string;
  description: string;
}

// Structured itinerary item for packages (references activities)
export interface PackageItineraryItem {
  id: string;
  dayNumber: number;
  activityId: string;
  startTime?: string;
  endTime?: string;
  order: number;
  notes?: string;
}

export interface ProductLocation {
  lat: number;
  lng: number;
  name: string;
  address?: string;
  /**
   * Optional preview image for this location (e.g. static map thumbnail).
   * Stored as a URL so it can be rendered without extra fetching.
   */
  imageUrl?: string;
}

// Seasonal Pricing
export interface SeasonalPrice {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  priceModifier: number;
  isActive: boolean;
}

// Promotional Pricing
export interface PromotionalPrice {
  id: string;
  name: string;
  code?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  startDate: string;
  endDate: string;
  minQuantity?: number;
  maxUses?: number;
  currentUses: number;
  isActive: boolean;
}

// Availability Rules
export interface AvailabilityRule {
  id: string;
  name: string;
  type: "blackout" | "minimum_stay" | "maximum_stay" | "advance_booking" | "last_minute";
  startDate?: string;
  endDate?: string;
  value?: number;
  isActive: boolean;
}

// Type-specific fields
export interface FlightDetails {
  originAirport: string;
  destinationAirport: string;
  airline: string;
  flightDuration?: string;
  originAirportLocation?: ProductLocation;
  destinationAirportLocation?: ProductLocation;
}

export interface HotelDetails {
  starRating: number;
  amenities: string[];
  checkInTime?: string;
  checkOutTime?: string;
}

export interface ActivityDetails {
  meetingPoint: string;
  duration: string;
  difficultyLevel?: "easy" | "moderate" | "hard";
  meetingPointLocation?: ProductLocation;
  /** Início e fim do período do catálogo (`YYYY-MM-DDTHH:mm`, hora local). */
  startDate: string;
  endDate: string;
}

export interface CarDetails {
  pickupLocation: string;
  dropoffLocation: string;
  vehicleType: string;
  pickupLocationCoords?: ProductLocation;
  dropoffLocationCoords?: ProductLocation;
}

export type PackagePricingMode = "manual" | "calculated";

export interface PackageDetails {
  numberOfDays: number;
  destinations: string[];
  activityIds: string[];
  pricingMode: PackagePricingMode;
  packageItinerary: PackageItineraryItem[];
  /**
   * Por defeito: instante de início da 1.ª atividade e de fim da última (derivadas ao guardar).
   * Formato `YYYY-MM-DDTHH:mm` (hora local).
   */
  startDate?: string;
  endDate?: string;
}

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  description: string;
  price: number;
  availability: number;
  status: ProductStatus;
  supplier: string;
  coverImage?: string;
  images: string[];
  location?: ProductLocation;
  inclusions: string[];
  exclusions: string[];
  itinerary: ProductItinerary[];
  variants: ProductVariant[];
  // Type-specific details
  flightDetails?: FlightDetails;
  hotelDetails?: HotelDetails;
  activityDetails?: ActivityDetails;
  carDetails?: CarDetails;
  packageDetails?: PackageDetails;
  // Group sizing
  groupMin?: number;
  groupMax?: number;
  // Pricing
  adultPrice?: number;
  childPrice?: number;
  // Pricing & Availability
  seasonalPrices: SeasonalPrice[];
  promotionalPrices: PromotionalPrice[];
  availabilityRules: AvailabilityRule[];
  createdAt: Date;
  updatedAt: Date;
  /**
   * When true, this row was built from a public roteiro for the portal catalog (not a row in `products`).
   */
  fromPublicTrip?: boolean;
  /** User id of the trip creator (from API); set when `fromPublicTrip` is true. */
  publicTripCreatorUserId?: string;
}

export const ruleTypeLabels: Record<AvailabilityRule["type"], string> = {
  blackout: "Período Bloqueado",
  minimum_stay: "Estadia Mínima",
  maximum_stay: "Estadia Máxima",
  advance_booking: "Antecedência Mínima",
  last_minute: "Última Hora",
};

export const typeLabels: Record<ProductType, string> = {
  package: "Pacote",
  flight: "Voo",
  hotel: "Hotel",
  car: "Carro",
  activity: "Atividade",
};

export const typeColors: Record<ProductType, string> = {
  package: "bg-primary/10 text-primary",
  flight: "bg-accent/10 text-accent",
  hotel: "bg-success/10 text-success",
  car: "bg-warning/10 text-warning",
  activity: "bg-purple-100 text-purple-700",
};

export const statusConfig: Record<ProductStatus, { label: string; className: string }> = {
  active: { label: "Ativo", className: "bg-success/10 text-success border-success/20" },
  inactive: { label: "Inativo", className: "bg-muted text-muted-foreground border-muted" },
  draft: { label: "Rascunho", className: "bg-warning/10 text-warning border-warning/20" },
};

// Dynamic tab configuration per type
export const typeTabConfig: Record<ProductType, { key: string; label: string }[]> = {
  package: [
    { key: "activities", label: "Atividades" },
    { key: "itinerary", label: "Itinerário" },
    { key: "details", label: "Detalhes" },
  ],
  flight: [
    { key: "flight", label: "Dados do Voo" },
    { key: "details", label: "Detalhes" },
  ],
  hotel: [
    { key: "hotel", label: "Comodidades" },
    { key: "details", label: "Detalhes" },
  ],
  car: [
    { key: "car", label: "Veículo" },
    { key: "details", label: "Detalhes" },
  ],
  activity: [
    { key: "activity", label: "Ponto de Encontro" },
    { key: "details", label: "Detalhes" },
  ],
};
