import { useState } from "react";
import { MapPin, Users, Star, ArrowRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product, typeLabels, typeColors } from "@/types/product";
import { formatCurrency } from "@/lib/currency";
import { isOwnPublicTrip } from "@/lib/publicTripBookingRules";
import {
  isActivityCatalogStarted,
  isProductBookableInBookingEngine,
} from "@/lib/portalCatalogFilters";
import { useCatalogBookingNowMs } from "@/hooks/useCatalogBookingNowMs";
import { ProductDetailsDialog } from "@/components/products/ProductDetailsDialog";
import { LocationMiniMap } from "@/components/shared/LocationMiniMap";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProductSearchResultsProps {
  products: Product[];
  onSelect: (product: Product) => void;
  currentUserId?: string | null;
}

export const ProductSearchResults = ({
  products,
  onSelect,
  currentUserId = null,
}: ProductSearchResultsProps) => {
  const catalogNowMs = useCatalogBookingNowMs();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  if (products.length === 0) {
    return (
      <div className="text-center py-12 bg-card border border-border rounded-xl">
        <p className="text-muted-foreground">
          Nenhum produto encontrado. Tente ajustar os filtros.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {products.length} produto{products.length !== 1 ? "s" : ""} encontrado
          {products.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid gap-4">
        {products.map((product) => {
          const ownPublicTrip = isOwnPublicTrip(product, currentUserId);
          const activityStarted = isActivityCatalogStarted(product, catalogNowMs);
          const canReserve =
            isProductBookableInBookingEngine(product, catalogNowMs) && !ownPublicTrip;
          return (
          <div
            key={product.id}
            className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Map / Image */}
              <div className="lg:w-64 h-48 lg:h-40 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                {product.location ? (
                  <LocationMiniMap
                    lat={product.location.lat}
                    lng={product.location.lng}
                    name={product.location.name}
                    height="100%"
                    zoom={13}
                    interactive={false}
                    className="h-full w-full rounded-none border-0"
                  />
                ) : product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <MapPin className="w-12 h-12" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {product.fromPublicTrip ? (
                        <Badge
                          variant="secondary"
                          className="bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-800"
                        >
                          Roteiro
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className={typeColors[product.type]}
                        >
                          {typeLabels[product.type]}
                        </Badge>
                      )}
                      {activityStarted && (
                        <Badge
                          variant="outline"
                          className="bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-200"
                        >
                          Iniciada
                        </Badge>
                      )}
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-medium">4.8</span>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {product.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {product.supplier}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {product.description}
                </p>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{product.availability} disponíveis</span>
                  </div>
                  {product.variants.length > 0 && (
                    <div className="flex items-center gap-1">
                      <span>{product.variants.length} variantes</span>
                    </div>
                  )}
                </div>

                {/* Inclusions preview */}
                {product.inclusions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {product.inclusions.slice(0, 3).map((inclusion, idx) => (
                      <Badge
                        key={idx}
                        variant="outline"
                        className="text-xs bg-success/5 text-success border-success/20"
                      >
                        ✓ {inclusion}
                      </Badge>
                    ))}
                    {product.inclusions.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{product.inclusions.length - 3} mais
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Action */}
              <div className="lg:w-48 flex lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-border lg:pl-6">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">A partir de</p>
                  <p className="text-2xl font-bold text-foreground">
                    {formatCurrency(product.price)}
                  </p>
                  <p className="text-xs text-muted-foreground">por pessoa</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setSelectedProduct(product); setDetailsOpen(true); }} className="gap-1">
                  <Eye className="w-4 h-4" />
                  Detalhes
                </Button>
                {ownPublicTrip ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex w-full lg:w-auto">
                        <Button type="button" disabled className="gap-2 w-full">
                          Reservar
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <p>Não pode reservar o roteiro público que criou.</p>
                    </TooltipContent>
                  </Tooltip>
                ) : !canReserve ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex w-full lg:w-auto">
                        <Button type="button" disabled className="gap-2 w-full">
                          Reservar
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="left">
                      <p>
                        {activityStarted
                          ? "Esta atividade já começou — as reservas estão encerradas."
                          : "Este produto não está disponível para reserva."}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Button onClick={() => onSelect(product)} className="gap-2">
                    Reservar
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>

      <ProductDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        product={selectedProduct}
      />
    </div>
  );
};
