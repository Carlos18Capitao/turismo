import { useMemo, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { SearchFiltersPanel } from "@/components/bookings/SearchFiltersPanel";
import { ProductSearchResults } from "@/components/bookings/ProductSearchResults";
import { BookingWizard } from "@/components/bookings/BookingWizard";
import { Product } from "@/types/product";
import { SearchFilters, Booking } from "@/types/booking";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/hooks/useProducts";
import { usePortalProducts } from "@/hooks/usePortalProducts";
import { isProductVisibleInBookingEngine } from "@/lib/portalCatalogFilters";
import { useCatalogBookingNowMs } from "@/hooks/useCatalogBookingNowMs";
import { useToast } from "@/hooks/use-toast";

function productSearchHaystack(product: Product): string {
  const dest = (product.packageDetails?.destinations ?? []).join(" ");
  return [
    product.name,
    product.supplier,
    product.description,
    product.location?.name,
    dest,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function Bookings() {
  /** Catálogo público (mesma origem que o Portal): `/public/trips` + `/public/products`. */
  const { products: portalProducts } = usePortalProducts();
  /** Inventário interno (requer permissão); clientes não têm acesso — lista fica vazia sem erro. */
  const { products: inventoryProducts } = useProducts();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({
    destination: "",
    checkIn: "",
    checkOut: "",
    productType: "all",
    minPrice: 0,
    maxPrice: 800000, // Kwanzas (AOA) - cobre pacotes, voos, hotéis, etc.
    guests: 2,
    sortBy: "price_asc",
  });

  const mergedCatalog = useMemo(() => {
    const byId = new Map<string, Product>();
    for (const p of portalProducts) byId.set(p.id, p);
    for (const p of inventoryProducts) {
      if (!byId.has(p.id)) byId.set(p.id, p);
    }
    return [...byId.values()];
  }, [portalProducts, inventoryProducts]);

  const catalogBookingNowMs = useCatalogBookingNowMs();
  /** Sem período expirado: atividades/roteiros só com `agora ≤ endDate` (e catálogo válido). */
  const catalogProducts = mergedCatalog.filter((p) =>
    isProductVisibleInBookingEngine(p, catalogBookingNowMs)
  );

  const filteredProducts = catalogProducts
    .filter((product) => {
      const q = filters.destination.trim().toLowerCase();
      const matchesSearch = !q || productSearchHaystack(product).includes(q);
      const matchesType =
        filters.productType === "all"
          ? true
          : filters.productType === "roteiro"
            ? product.fromPublicTrip === true
            : product.type === filters.productType;
      const matchesStatus = product.status === "active";
      const matchesPrice =
        product.price >= filters.minPrice && product.price <= filters.maxPrice;
      return matchesSearch && matchesType && matchesStatus && matchesPrice;
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case "price_asc":
          return a.price - b.price;
        case "price_desc":
          return b.price - a.price;
        case "name":
          return a.name.localeCompare(b.name);
        case "availability":
          return b.availability - a.availability;
        default:
          return 0;
      }
    });

  const handleBookingComplete = (booking: Booking) => {
    toast({
      title: "Reserva confirmada",
      description: `Reserva ${booking.bookingNumber} confirmada com sucesso.`,
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          {!selectedProduct ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Motor de Reservas</h1>
                <p className="text-muted-foreground">Pesquise e reserve serviços turísticos</p>
              </div>
              <SearchFiltersPanel filters={filters} onFiltersChange={setFilters} onSearch={() => {}} />
              <ProductSearchResults
                products={filteredProducts}
                onSelect={setSelectedProduct}
                currentUserId={currentUser?.id}
              />
            </div>
          ) : (
            <div>
              <BookingWizard
                product={selectedProduct}
                onComplete={handleBookingComplete}
                onCancel={() => setSelectedProduct(null)}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
