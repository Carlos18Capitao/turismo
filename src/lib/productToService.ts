import { Product, ProductType, ProductLocation } from "@/types/product";
import { PartnerService, ServiceType, GeoPoint } from "@/types/trip";

// Angola default coordinates for products without location
const ANGOLA_LOCATIONS = [
  { lat: -8.8383, lng: 13.2344, name: "Luanda" },
  { lat: -12.5763, lng: 13.4055, name: "Benguela" },
  { lat: -14.9240, lng: 13.4936, name: "Lubango" },
  { lat: -15.1961, lng: 12.1522, name: "Namibe" },
  { lat: -12.7761, lng: 15.7394, name: "Huambo" },
  { lat: -9.0756, lng: 16.0028, name: "Kalandula" },
];

// Map product types to service types
const productTypeToServiceType: Record<ProductType, ServiceType> = {
  package: "activity",
  flight: "transport",
  hotel: "hotel",
  car: "car_rental",
  activity: "activity",
};

function productLocationToGeoPoint(loc: ProductLocation): GeoPoint {
  return {
    lat: loc.lat,
    lng: loc.lng,
    name: loc.name,
    address: loc.address,
  };
}

/**
 * Prefer the product's real catalog coordinates so partner pins never replace or
 * stack on the trip origin (registered at creation). Fallbacks keep demo data usable.
 */
function resolveServiceLocation(product: Product, index: number): GeoPoint {
  if (product.location) {
    return productLocationToGeoPoint(product.location);
  }
  if (product.type === "flight" && product.flightDetails?.originAirportLocation) {
    return productLocationToGeoPoint(product.flightDetails.originAirportLocation);
  }
  if (product.carDetails?.pickupLocationCoords) {
    return productLocationToGeoPoint(product.carDetails.pickupLocationCoords);
  }
  return ANGOLA_LOCATIONS[index % ANGOLA_LOCATIONS.length];
}

export const convertProductToService = (product: Product, index: number): PartnerService => {
  const location = resolveServiceLocation(product, index);

  return {
    id: `product-${product.id}`,
    name: product.name,
    type: productTypeToServiceType[product.type],
    description: product.description,
    location: {
      lat: location.lat,
      lng: location.lng,
      name: location.name,
      address: location.address ?? `${location.name}, Angola`,
    },
    priceRange: {
      min: product.price,
      max: product.variants.length > 0
        ? Math.max(product.price, ...product.variants.map(v => product.price + v.priceModifier))
        : product.price * 1.5,
    },
    rating: 4.0 + Math.random() * 0.9, // Random rating between 4.0 and 4.9
    images: product.images.length > 0 ? product.images : ["/placeholder.svg"],
    amenities: product.inclusions.slice(0, 4), // Take first 4 inclusions as amenities
    contactEmail: `reservas@${product.supplier.toLowerCase().replace(/\s/g, "")}.ao`,
    bookingUrl: "#",
  };
};

export const convertProductsToServices = (products: Product[]): PartnerService[] => {
  return products
    .filter(p => p.status === "active") // Only show active products
    .map((product, index) => convertProductToService(product, index));
};
