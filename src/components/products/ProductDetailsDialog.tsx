import { Check, X, Calendar, Package, Tag, Clock, TrendingUp, TrendingDown, Percent, MapPin, Plane, Hotel, Car, Users, StickyNote, ExternalLink, Copy } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Product, typeLabels, typeColors, statusConfig, ruleTypeLabels } from "@/types/product";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";
import { LocationMiniMap } from "@/components/shared/LocationMiniMap";
import { toast } from "sonner";
import { derivePackageCatalogDateRange } from "@/lib/packageDateRange";
import { formatCatalogDateTimeHuman } from "@/lib/tripCalendarDate";
import { isActivityCatalogStarted } from "@/lib/portalCatalogFilters";
import { useCatalogBookingNowMs } from "@/hooks/useCatalogBookingNowMs";

interface ProductDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  allProducts?: Product[];
}

export const ProductDetailsDialog = ({
  open,
  onOpenChange,
  product,
  allProducts = [],
}: ProductDetailsDialogProps) => {
  const catalogNowMs = useCatalogBookingNowMs();

  if (!product) return null;

  const activityStarted = isActivityCatalogStarted(product, catalogNowMs);

  // Defensive normalization: API responses may omit/null fields
  const inclusions = product.inclusions ?? [];
  const exclusions = product.exclusions ?? [];
  const variants = product.variants ?? [];
  const itinerary = product.itinerary ?? [];
  const seasonalPrices = product.seasonalPrices ?? [];
  const promotionalPrices = product.promotionalPrices ?? [];
  const availabilityRules = product.availabilityRules ?? [];

  const packageItineraryForRange = product.packageDetails?.packageItinerary ?? [];
  const derivedPackageRange = derivePackageCatalogDateRange(packageItineraryForRange, allProducts);
  const displayPackageStart = product.packageDetails?.startDate ?? derivedPackageRange.startDate ?? null;
  const displayPackageEnd = product.packageDetails?.endDate ?? derivedPackageRange.endDate ?? null;

  const createdAt = product.createdAt instanceof Date ? product.createdAt : new Date(product.createdAt as unknown as string);
  const updatedAt = product.updatedAt instanceof Date ? product.updatedAt : new Date(product.updatedAt as unknown as string);

  const Section = ({
    title,
    icon,
    children,
    className,
  }: {
    title: React.ReactNode;
    icon?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
  }) => (
    <section className={cn("rounded-xl border border-border bg-card/60 shadow-sm", className)}>
      <header className="flex items-center gap-2 px-4 py-3 border-b border-border/60">
        {icon}
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </header>
      <div className="p-4">{children}</div>
    </section>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 [&>button.absolute.right-4.top-4]:hidden">
        <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <DialogHeader className="px-6 py-5 relative">
            <DialogClose
              className={cn(
                "absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/60 bg-background/70 text-muted-foreground",
                "hover:bg-muted/40 hover:text-foreground transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              )}
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </DialogClose>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <DialogTitle className="font-display text-xl sm:text-2xl tracking-tight truncate">
                  {product.name}
                </DialogTitle>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ring-1 ring-inset ring-border/50",
                      typeColors[product.type]
                    )}
                  >
                    {typeLabels[product.type]}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn("font-medium bg-background/60", statusConfig[product.status].className)}
                  >
                    {statusConfig[product.status].label}
                  </Badge>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="inline-flex flex-col items-start sm:items-end gap-0.5 rounded-xl border border-border bg-card/60 px-4 py-2 shadow-sm">
                  <p className="text-2xl font-bold text-primary leading-none tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {product.availability} unidades disponíveis
                  </p>
                </div>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="space-y-6 px-6 pb-6 pt-5">
          {/* Cover Image */}
          {product.coverImage && (
            <div className="rounded-xl overflow-hidden border border-border bg-muted/20 shadow-sm">
              <div className="relative">
                <img src={product.coverImage} alt={product.name} className="w-full h-56 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent" />
              </div>
            </div>
          )}

          {/* Description */}
          <Section title="Descrição">
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
              {product.description}
            </p>
          </Section>

          {/* Pricing */}
          {(product.adultPrice || product.childPrice) && (
            <Section title="Preços" icon={<Tag className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-3 sm:grid-cols-2">
                {product.adultPrice && (
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/60">
                    <p className="text-xs text-muted-foreground">Preço Adulto</p>
                    <p className="text-lg font-semibold text-foreground tabular-nums">
                      {formatCurrency(product.adultPrice)}
                    </p>
                  </div>
                )}
                {product.childPrice !== undefined && product.childPrice > 0 && (
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/60">
                    <p className="text-xs text-muted-foreground">Preço Criança</p>
                    <p className="text-lg font-semibold text-foreground tabular-nums">
                      {formatCurrency(product.childPrice)}
                    </p>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Group Size */}
          {(product.groupMin || product.groupMax) && (
            <Section title="Grupo" icon={<Users className="w-4 h-4 text-muted-foreground" />}>
              <p className="text-sm text-muted-foreground">
                Grupo: {product.groupMin || 1} - {product.groupMax || "∞"} pessoas
              </p>
            </Section>
          )}

          {/* Location */}
          {product.location && (
            <Section title="Localização" icon={<MapPin className="w-4 h-4 text-primary" />}>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{product.location.name}</p>
                    {product.location.address && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{product.location.address}</p>
                    )}
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/30 px-2.5 py-1 text-[11px] text-muted-foreground">
                      <span className="tabular-nums">
                        {product.location.lat.toFixed(5)}, {product.location.lng.toFixed(5)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-border/60 bg-background hover:bg-accent text-xs text-foreground transition-colors"
                      onClick={() => {
                        const text = `${product.location.lat},${product.location.lng}`;
                        navigator.clipboard?.writeText(text);
                        toast.success("Coordenadas copiadas");
                      }}
                      title="Copiar coordenadas"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copiar
                    </button>
                    <a
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-xs transition-colors"
                      href={`https://www.google.com/maps?q=${product.location.lat},${product.location.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      title="Abrir no Google Maps"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Abrir
                    </a>
                    <a
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-border/60 bg-background hover:bg-accent text-xs text-foreground transition-colors"
                      href={`https://www.openstreetmap.org/?mlat=${product.location.lat}&mlon=${product.location.lng}#map=16/${product.location.lat}/${product.location.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      title="Abrir no OpenStreetMap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      OSM
                    </a>
                  </div>
                </div>

                <div className="relative w-full">
                  <LocationMiniMap
                    lat={product.location.lat}
                    lng={product.location.lng}
                    name={product.location.name}
                    height={220}
                    className="shadow-sm"
                  />
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-end">
                    <span className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-background/90 backdrop-blur border border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground shadow-sm">
                      OpenStreetMap
                    </span>
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* Supplier */}
          <Section title="Fornecedor" icon={<Package className="w-4 h-4 text-muted-foreground" />}>
            <p className="text-sm text-muted-foreground">{product.supplier}</p>
          </Section>
          {/* Package date range */}
          {product.type === "package" && displayPackageStart && displayPackageEnd && (
            <Section title="Período do pacote" icon={<Calendar className="w-4 h-4 text-muted-foreground" />}>
              <p className="text-sm text-foreground">
                {formatCatalogDateTimeHuman(displayPackageStart)} — {formatCatalogDateTimeHuman(displayPackageEnd)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Corresponde à data de início da primeira atividade e à data de fim da última no itinerário estruturado.
              </p>
            </Section>
          )}

          {/* Package Activities */}
          {product.type === "package" && product.packageDetails?.activityIds && product.packageDetails.activityIds.length > 0 && (
            <Section
              title={
                <span>
                  Atividades do Pacote ({product.packageDetails.activityIds.length})
                </span>
              }
              icon={<Package className="w-4 h-4 text-muted-foreground" />}
            >
              {product.packageDetails.pricingMode === "calculated" && (
                <p className="text-xs text-muted-foreground mb-3">
                  Preço calculado a partir das atividades
                </p>
              )}
              <div className="space-y-2">
                {product.packageDetails.activityIds.map((actId) => {
                  const activity = allProducts.find((p) => p.id === actId);
                  if (!activity) return null;
                  return (
                    <div
                      key={actId}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg border border-border/60 bg-muted/20 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {activity.coverImage ? (
                          <img src={activity.coverImage} alt={activity.name} className="w-10 h-10 rounded-md object-cover border border-border/60" />
                        ) : (
                          <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center border border-border/60">
                            <Package className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{activity.name}</p>
                          <span className={cn("inline-flex text-xs px-1.5 py-0.5 rounded ring-1 ring-inset ring-border/50", typeColors[activity.type])}>
                            {typeLabels[activity.type]}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-foreground tabular-nums whitespace-nowrap">
                        {formatCurrency(activity.price)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {/* Type-specific details */}
          {product.flightDetails && (
            <Section title="Dados do Voo" icon={<Plane className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div><span className="text-muted-foreground">Origem:</span> <span className="text-foreground">{product.flightDetails.originAirport}</span></div>
                <div><span className="text-muted-foreground">Destino:</span> <span className="text-foreground">{product.flightDetails.destinationAirport}</span></div>
                <div><span className="text-muted-foreground">Companhia:</span> <span className="text-foreground">{product.flightDetails.airline}</span></div>
                {product.flightDetails.flightDuration && (
                  <div><span className="text-muted-foreground">Duração:</span> <span className="text-foreground">{product.flightDetails.flightDuration}</span></div>
                )}
              </div>
            </Section>
          )}

          {product.hotelDetails && (
            <Section title="Comodidades" icon={<Hotel className="w-4 h-4 text-muted-foreground" />}>
              <p className="text-sm text-muted-foreground mb-3">
                {"⭐".repeat(product.hotelDetails.starRating)} ({product.hotelDetails.starRating} estrelas)
              </p>
              {product.hotelDetails.amenities.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.hotelDetails.amenities.map((a, i) => (
                    <span key={i} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full ring-1 ring-inset ring-primary/15">
                      {a}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
                {product.hotelDetails.checkInTime && <span>Check-in: {product.hotelDetails.checkInTime}</span>}
                {product.hotelDetails.checkOutTime && <span>Check-out: {product.hotelDetails.checkOutTime}</span>}
              </div>
            </Section>
          )}

          {product.activityDetails && (
            <Section
              title={
                <span className="flex flex-wrap items-center gap-2">
                  Detalhes da Atividade
                  {activityStarted && (
                    <Badge
                      variant="outline"
                      className="font-normal bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-200"
                    >
                      Iniciada
                    </Badge>
                  )}
                </span>
              }
              icon={<MapPin className="w-4 h-4 text-muted-foreground" />}
            >
              <div className="grid gap-2 text-sm">
                <div><span className="text-muted-foreground">Ponto de Encontro:</span> <span className="text-foreground">{product.activityDetails.meetingPoint}</span></div>
                <div><span className="text-muted-foreground">Duração:</span> <span className="text-foreground">{product.activityDetails.duration}</span></div>
                <div><span className="text-muted-foreground">Disponível de:</span> <span className="text-foreground">{formatCatalogDateTimeHuman(product.activityDetails.startDate)}</span></div>
                <div><span className="text-muted-foreground">Até:</span> <span className="text-foreground">{formatCatalogDateTimeHuman(product.activityDetails.endDate)}</span></div>
                {product.activityDetails.difficultyLevel && (
                  <div><span className="text-muted-foreground">Dificuldade:</span> <span className="text-foreground capitalize">{product.activityDetails.difficultyLevel === "easy" ? "Fácil" : product.activityDetails.difficultyLevel === "moderate" ? "Moderado" : "Difícil"}</span></div>
                )}
              </div>
            </Section>
          )}

          {product.carDetails && (
            <Section title="Dados do Veículo" icon={<Car className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-2 text-sm">
                <div><span className="text-muted-foreground">Levantamento:</span> <span className="text-foreground">{product.carDetails.pickupLocation}</span></div>
                <div><span className="text-muted-foreground">Devolução:</span> <span className="text-foreground">{product.carDetails.dropoffLocation}</span></div>
                <div><span className="text-muted-foreground">Tipo:</span> <span className="text-foreground">{product.carDetails.vehicleType}</span></div>
              </div>
            </Section>
          )}

          {/* Inclusions & Exclusions */}
          {(product.inclusions.length > 0 || product.exclusions.length > 0) && (
            <Section title="Inclusões e Exclusões">
              <div className="grid gap-6 sm:grid-cols-2">
                {inclusions.length > 0 && (
                  <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Check className="w-4 h-4 text-success" /> Inclusões
                    </h4>
                    <ul className="space-y-2">
                      {inclusions.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {exclusions.length > 0 && (
                  <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <X className="w-4 h-4 text-destructive" /> Exclusões
                    </h4>
                    <ul className="space-y-2">
                      {exclusions.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <X className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Variants */}
          {variants.length > 0 && (
            <Section title="Variantes" icon={<Package className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-2">
                {variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/20 border border-border/60 hover:bg-muted/30 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{variant.name}</p>
                      <p className="text-sm text-muted-foreground">{variant.availability} disponíveis</p>
                      {(variant.adultPrice || variant.childPrice) && (
                        <p className="text-xs text-muted-foreground">
                          {variant.adultPrice ? `Adulto: ${formatCurrency(variant.adultPrice)}` : ""}
                          {variant.adultPrice && variant.childPrice ? " · " : ""}
                          {variant.childPrice ? `Criança: ${formatCurrency(variant.childPrice)}` : ""}
                        </p>
                      )}
                    </div>
                    <p className="font-semibold text-foreground tabular-nums whitespace-nowrap">
                      {variant.priceModifier >= 0 ? "+" : ""}{variant.priceModifier.toLocaleString()} Akz
                    </p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Itinerary - Package: activity-based; Others: text-based */}
          {product.type === "package" && product.packageDetails?.packageItinerary && product.packageDetails.packageItinerary.length > 0 && (
            <Section title="Itinerário do Pacote" icon={<Calendar className="w-4 h-4 text-muted-foreground" />}>
              <div className="space-y-4">
                {Array.from(
                  new Set(product.packageDetails.packageItinerary.map((i) => i.dayNumber))
                )
                  .sort((a, b) => a - b)
                  .map((dayNum) => {
                    const dayItems = product.packageDetails!.packageItinerary
                      .filter((i) => i.dayNumber === dayNum)
                      .sort((a, b) => a.order - b.order);
                    return (
                      <div key={dayNum} className="rounded-lg border border-border/60 bg-muted/10 p-3">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shadow-sm">
                            <span className="text-[10px] font-bold text-primary-foreground">{dayNum}</span>
                          </div>
                          <span className="text-sm font-semibold text-foreground">Dia {dayNum}</span>
                        </div>
                        <div className="ml-1 space-y-2">
                          {dayItems.map((item) => {
                            const activity = allProducts.find((p) => p.id === item.activityId);
                            if (!activity) return null;
                            return (
                              <div
                                key={item.id}
                                className="flex items-center gap-3 p-3 rounded-lg border border-border/60 bg-background/40 hover:bg-background/60 transition-colors"
                              >
                                {activity.coverImage ? (
                                  <img src={activity.coverImage} alt={activity.name} className="w-9 h-9 rounded object-cover border border-border/60" />
                                ) : (
                                  <div className="w-9 h-9 rounded bg-muted flex items-center justify-center border border-border/60">
                                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                                  </div>
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-foreground truncate">{activity.name}</p>
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground mt-0.5">
                                    {item.startTime && (
                                      <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {item.startTime}{item.endTime ? ` - ${item.endTime}` : ""}
                                      </span>
                                    )}
                                    {item.notes && (
                                      <span className="flex items-center gap-1 min-w-0">
                                        <StickyNote className="w-3 h-3 flex-shrink-0" />
                                        <span className="truncate">{item.notes}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Section>
          )}
          {product.type !== "package" && product.itinerary.length > 0 && (
            <Section title="Itinerário" icon={<Calendar className="w-4 h-4 text-muted-foreground" />}>
              <div className="space-y-3">
                {itinerary.map((day) => (
                  <div key={day.day} className="relative pl-7 pb-4 last:pb-0">
                    <div className="absolute left-0 top-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
                      <span className="text-[10px] font-bold text-primary-foreground">{day.day}</span>
                    </div>
                    <div className="absolute left-[9px] top-5 bottom-0 w-0.5 bg-border/70 last:hidden" />
                    <div className="ml-1 rounded-lg border border-border/60 bg-muted/10 p-3">
                      <p className="font-medium text-foreground">{day.title}</p>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                        {day.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Seasonal Prices */}
          {seasonalPrices.length > 0 && (
            <Section title="Preços Sazonais" icon={<Calendar className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-2">
                {seasonalPrices.map((season) => (
                  <div
                    key={season.id}
                    className={cn(
                      "flex items-center justify-between gap-4 p-3 rounded-lg border transition-colors",
                      season.isActive
                        ? "bg-muted/20 border-border/60 hover:bg-muted/30"
                        : "bg-muted/10 border-border/40 opacity-60"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {season.priceModifier > 0 ? (
                        <TrendingUp className="w-4 h-4 text-destructive" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-success" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{season.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(season.startDate).toLocaleDateString("pt-PT")} - {new Date(season.endDate).toLocaleDateString("pt-PT")}
                        </p>
                      </div>
                    </div>
                    <Badge variant={season.priceModifier > 0 ? "destructive" : "default"} className="font-mono tabular-nums whitespace-nowrap">
                      {season.priceModifier > 0 ? "+" : ""}{season.priceModifier}%
                    </Badge>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Promotional Prices */}
          {promotionalPrices.length > 0 && (
            <Section title="Promoções Ativas" icon={<Tag className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-2">
                {promotionalPrices.map((promo) => (
                  <div
                    key={promo.id}
                    className={cn(
                      "p-3 rounded-lg border transition-colors",
                      promo.isActive
                        ? "bg-primary/5 border-primary/20 hover:bg-primary/10"
                        : "bg-muted/10 border-border/40 opacity-60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="font-medium text-foreground truncate">{promo.name}</p>
                        {promo.code && (
                          <Badge variant="outline" className="font-mono text-xs bg-background/60">
                            {promo.code}
                          </Badge>
                        )}
                      </div>
                      <Badge className="flex items-center gap-1 tabular-nums whitespace-nowrap">
                        {promo.discountType === "percentage" ? (
                          <>
                            <Percent className="w-3 h-3" /> {promo.discountValue}%
                          </>
                        ) : (
                          <>{formatCurrency(promo.discountValue)}</>
                        )}
                      </Badge>
                    </div>
                    {promo.maxUses && (
                      <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Utilizações</span>
                          <span className="tabular-nums">
                            {promo.currentUses} / {promo.maxUses}
                          </span>
                        </div>
                        <Progress value={(promo.currentUses / promo.maxUses) * 100} className="h-1.5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Availability Rules */}
          {availabilityRules.length > 0 && (
            <Section title="Regras de Disponibilidade" icon={<Clock className="w-4 h-4 text-muted-foreground" />}>
              <div className="grid gap-2">
                {availabilityRules.map((rule) => (
                  <div
                    key={rule.id}
                    className={cn(
                      "flex items-center justify-between gap-4 p-3 rounded-lg border transition-colors",
                      rule.isActive
                        ? "bg-muted/20 border-border/60 hover:bg-muted/30"
                        : "bg-muted/10 border-border/40 opacity-60"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{rule.name}</p>
                      <p className="text-xs text-muted-foreground">{ruleTypeLabels[rule.type]}</p>
                    </div>
                    <Badge variant={rule.isActive ? "default" : "secondary"} className="whitespace-nowrap">
                      {rule.isActive ? "Ativa" : "Inativa"}
                    </Badge>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Dates */}
          <div className="rounded-xl border border-border bg-card/40 px-4 py-3 text-xs text-muted-foreground">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>Criado: {Number.isFinite(createdAt.getTime()) ? createdAt.toLocaleDateString("pt-PT") : "-"}</span>
              <span>Atualizado: {Number.isFinite(updatedAt.getTime()) ? updatedAt.toLocaleDateString("pt-PT") : "-"}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
