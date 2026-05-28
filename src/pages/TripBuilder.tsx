import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Plus,
  ArrowLeft,
  Loader2,
  Calendar,
  MapPin,
  Navigation,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TripMap } from "@/components/trips/TripMap";
import { ItineraryBuilder } from "@/components/trips/ItineraryBuilder";
import { ItineraryControls } from "@/components/trips/ItineraryControls";
import { ServiceSuggestionsPanel } from "@/components/trips/ServiceSuggestionsPanel";
import { TripFormDialog } from "@/components/trips/TripFormDialog";
import { useTrips } from "@/hooks/useTrips";
import {
  CustomTrip,
  ItineraryItem,
  PartnerService,
  GeoPoint,
  tripStatusConfig,
  visibilityConfig,
} from "@/types/trip";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { geocodeLocation } from "@/lib/geocoding";
import { isPointNearRoute, geoPointsMatch } from "@/lib/geoUtils";
import { partnerServiceDayExplanation, resolveDayForPartnerService } from "@/lib/itineraryPlacement";
import { calendarDateTimeRangeForTripDay } from "@/lib/tripItineraryDates";
import { GeoPointPhotoStrip } from "@/components/trips/GeoPointPhotoStrip";

/** Same buffer as `findServicesNearRoute` — only services in this corridor count for map pins. */
const ROUTE_CORRIDOR_KM = 5;

const TripBuilder = () => {
  const {
    trips,
    isLoadingTrips,
    tripsLoadError,
    partnerServices,
    createTrip,
    updateTrip,
    addItineraryItem,
    updateItineraryItem,
    removeItineraryItem,
    reorderItinerary,
    findServicesNearRoute,
  } = useTrips();

  const { currentUser } = useAuth();

  const canMutateTrip = useCallback(
    (tripId: string) => {
      const tr = trips.find((t) => t.id === tripId);
      if (!tr) return false;
      if (!currentUser?.id) return true;
      return tr.createdBy === currentUser.id;
    },
    [trips, currentUser?.id]
  );

  const readOnlyToast = useCallback(() => {
    toast({
      title: "Só leitura",
      description: "Este roteiro foi partilhado consigo. Só o autor pode alterá-lo.",
      variant: "destructive",
    });
  }, []);

  const updateTripIfOwner = useCallback(
    (id: string, updates: Partial<CustomTrip>) => {
      if (!canMutateTrip(id)) {
        readOnlyToast();
        return;
      }
      updateTrip(id, updates);
    },
    [canMutateTrip, readOnlyToast, updateTrip]
  );

  const addItineraryItemIfOwner = useCallback(
    (tripId: string, item: Omit<ItineraryItem, "id">) => {
      if (!canMutateTrip(tripId)) {
        readOnlyToast();
        return;
      }
      return addItineraryItem(tripId, item);
    },
    [addItineraryItem, canMutateTrip, readOnlyToast]
  );

  const updateItineraryItemIfOwner = useCallback(
    (tripId: string, itemId: string, updates: Partial<ItineraryItem>) => {
      if (!canMutateTrip(tripId)) {
        readOnlyToast();
        return;
      }
      updateItineraryItem(tripId, itemId, updates);
    },
    [canMutateTrip, readOnlyToast, updateItineraryItem]
  );

  const removeItineraryItemIfOwner = useCallback(
    (tripId: string, itemId: string) => {
      if (!canMutateTrip(tripId)) {
        readOnlyToast();
        return;
      }
      removeItineraryItem(tripId, itemId);
    },
    [canMutateTrip, readOnlyToast, removeItineraryItem]
  );

  const reorderItineraryIfOwner = useCallback(
    (tripId: string, newItems: ItineraryItem[]) => {
      if (!canMutateTrip(tripId)) {
        readOnlyToast();
        return;
      }
      reorderItinerary(tripId, newItems);
    },
    [canMutateTrip, readOnlyToast, reorderItinerary]
  );

  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [waypointInput, setWaypointInput] = useState("");
  const [isGeocodingWaypoint, setIsGeocodingWaypoint] = useState(false);
  const [activeDay, setActiveDay] = useState(1);

  // Get selected trip from global state to stay in sync
  const selectedTrip = useMemo(() => {
    if (!selectedTripId) return null;
    return trips.find((t) => t.id === selectedTripId) || null;
  }, [selectedTripId, trips]);

  // Get route points for the selected trip
  const routePoints = useMemo(() => {
    if (!selectedTrip) return [];
    return [
      selectedTrip.route.origin,
      ...selectedTrip.route.waypoints,
      selectedTrip.route.destination,
    ];
  }, [selectedTrip]);

  // Find services within 5km of the selected trip's route using Turf.js
  const nearbyServices = useMemo(() => {
    if (!selectedTrip || routePoints.length === 0) return [];
    return findServicesNearRoute(routePoints, 5); // 5km radius
  }, [routePoints, findServicesNearRoute]);

  /** Partner pins on the map only for services already in the itinerary and still within origin→destination corridor. */
  const itineraryServicesOnMap = useMemo(() => {
    if (!selectedTrip || routePoints.length === 0) return [];
    const nearbyById = new Map(nearbyServices.map((s) => [s.id, s]));
    const seen = new Set<string>();
    const out: PartnerService[] = [];

    for (const item of selectedTrip.itinerary) {
      if (!item.service) continue;
      const svc = item.service;
      if (seen.has(svc.id)) continue;
      if (!isPointNearRoute(svc.location, routePoints, ROUTE_CORRIDOR_KM)) continue;
      seen.add(svc.id);
      out.push(nearbyById.get(svc.id) ?? svc);
    }
    return out;
  }, [selectedTrip, routePoints, nearbyServices]);

  /** Partner catalogue IDs already linked on the itinerary (one add per service). */
  const addedPartnerServiceIds = useMemo(() => {
    if (!selectedTrip) return new Set<string>();
    const ids = new Set<string>();
    for (const item of selectedTrip.itinerary) {
      if (item.service?.id) ids.add(item.service.id);
    }
    return ids;
  }, [selectedTrip?.itinerary]);

  const handleCreateTrip = (data: Omit<CustomTrip, "id" | "createdAt" | "updatedAt">) => {
    (async () => {
      try {
        const newTrip = await createTrip(data);
        setSelectedTripId(newTrip.id);
      } catch (error) {
        console.error("Failed to persist trip:", error);
        toast({
          title: "Erro ao gravar roteiro",
          description: "Não foi possível gravar o roteiro no servidor. Verifique se está autenticado e se o backend está a correr.",
          variant: "destructive",
        });
      }
    })();
  };

  const handleAddService = (service: PartnerService) => {
    if (!selectedTrip) return;
    if (!canMutateTrip(selectedTrip.id)) {
      readOnlyToast();
      return;
    }

    if (addedPartnerServiceIds.has(service.id)) {
      toast({
        title: "Já no roteiro",
        description: `${service.name} já foi adicionado a este itinerário.`,
      });
      return;
    }

    const day = resolveDayForPartnerService(service, selectedTrip, routePoints);
    setActiveDay(day);

    const itemsInDay = selectedTrip.itinerary.filter((i) => i.day === day);
    const { startDate, endDate } = calendarDateTimeRangeForTripDay(selectedTrip.startDate, day);
    const newItem: Omit<ItineraryItem, "id"> = {
      day,
      order: itemsInDay.length + 1,
      type: "service",
      title: service.name,
      description: service.description,
      location: service.location,
      service,
      cost: service.priceRange.min,
      startDate,
      endDate,
      isBooked: false,
    };

    addItineraryItemIfOwner(selectedTrip.id, newItem);

    toast({
      title: "Serviço adicionado",
      description: partnerServiceDayExplanation(service, day),
    });
  };

  const handleAddStopToItinerary = (stop: GeoPoint) => {
    if (!selectedTrip) return;
    if (!canMutateTrip(selectedTrip.id)) {
      readOnlyToast();
      return;
    }

    const alreadyAdded = selectedTrip.itinerary.some(
      (i) => i.type === "destination" && i.location?.name === stop.name
    );

    if (alreadyAdded) {
      toast({
        title: "Já no itinerário",
        description: `${stop.name} já foi adicionada ao itinerário.`,
      });
      return;
    }

    const itemsInDay = selectedTrip.itinerary.filter((i) => i.day === activeDay);
    const { startDate, endDate } = calendarDateTimeRangeForTripDay(selectedTrip.startDate, activeDay);
    const newItem: Omit<ItineraryItem, "id"> = {
      day: activeDay,
      order: itemsInDay.length + 1,
      type: "destination",
      title: stop.name,
      description: "Paragem no trajeto",
      location: stop,
      startDate,
      endDate,
      isBooked: false,
    };

    addItineraryItemIfOwner(selectedTrip.id, newItem);

    toast({
      title: "Paragem adicionada",
      description: `${stop.name} foi adicionada ao itinerário.`,
    });
  };

  const handleReorderItinerary = (newItems: ItineraryItem[]) => {
    if (!selectedTrip) return;
    reorderItineraryIfOwner(selectedTrip.id, newItems);
  };

  const handleUpdateItem = (itemId: string, updates: Partial<ItineraryItem>) => {
    if (!selectedTrip) return;
    const prevItem = selectedTrip.itinerary.find((i) => i.id === itemId);
    if (!prevItem) {
      updateItineraryItemIfOwner(selectedTrip.id, itemId, updates);
      return;
    }

    const merged: Partial<ItineraryItem> = { ...updates };
    if (updates.location && prevItem.location) {
      merged.location = { ...prevItem.location, ...updates.location };
    }

    if (prevItem.type === "destination" && merged.location?.images && prevItem.location) {
      const idx = selectedTrip.route.waypoints.findIndex((w) => geoPointsMatch(w, prevItem.location!));
      if (idx !== -1) {
        const waypoints = [...selectedTrip.route.waypoints];
        waypoints[idx] = { ...waypoints[idx], images: merged.location.images };
        const itinerary = selectedTrip.itinerary.map((i) =>
          i.id === itemId ? { ...i, ...merged, location: merged.location as GeoPoint } : i
        );
        updateTripIfOwner(selectedTrip.id, {
          route: { ...selectedTrip.route, waypoints },
          itinerary,
        });
        return;
      }
    }

    updateItineraryItemIfOwner(selectedTrip.id, itemId, merged);
  };

  const handleWaypointPhotosChange = (waypointIndex: number, images: string[]) => {
    if (!selectedTrip) return;
    const wp = selectedTrip.route.waypoints[waypointIndex];
    if (!wp) return;
    const newWaypoints = [...selectedTrip.route.waypoints];
    newWaypoints[waypointIndex] = { ...wp, images };
    const itinerary = selectedTrip.itinerary.map((i) => {
      if (i.type !== "destination" || !i.location) return i;
      if (geoPointsMatch(i.location, wp)) {
        return { ...i, location: { ...i.location, images } };
      }
      return i;
    });
    updateTripIfOwner(selectedTrip.id, {
      route: { ...selectedTrip.route, waypoints: newWaypoints },
      itinerary,
    });
  };

  const handleRemoveItem = (itemId: string) => {
    if (!selectedTrip) return;
    removeItineraryItemIfOwner(selectedTrip.id, itemId);
  };

  const handleAddWaypoint = useCallback(async () => {
    if (!selectedTrip || !waypointInput.trim() || isGeocodingWaypoint) return;
    if (!canMutateTrip(selectedTrip.id)) {
      readOnlyToast();
      return;
    }

    setIsGeocodingWaypoint(true);

    try {
      // Geocode the location using OpenStreetMap Nominatim API
      const result = await geocodeLocation(waypointInput, "ao");

      if (!result) {
        toast({
          title: "Localização não encontrada",
          description: `Não foi possível encontrar "${waypointInput}". Tente um nome de cidade ou local diferente.`,
          variant: "destructive",
        });
        return;
      }

      const newWaypoint: GeoPoint = {
        lat: result.lat,
        lng: result.lng,
        name: waypointInput,
      };

      const updatedRoute = {
        ...selectedTrip.route,
        waypoints: [...selectedTrip.route.waypoints, newWaypoint],
      };

      updateTripIfOwner(selectedTrip.id, { route: updatedRoute });
      setWaypointInput("");

      toast({
        title: "Paragem adicionada",
        description: `${waypointInput} (${result.displayName.split(",")[0]}) foi adicionada ao trajeto com coordenadas reais.`,
      });
    } catch (error) {
      console.error("Geocoding error:", error);
      toast({
        title: "Erro na geocodificação",
        description: "Ocorreu um erro ao buscar as coordenadas. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsGeocodingWaypoint(false);
    }
  }, [selectedTrip, waypointInput, isGeocodingWaypoint, updateTripIfOwner, canMutateTrip, readOnlyToast]);

  // Get existing days in itinerary
  const existingDays = useMemo(() => {
    if (!selectedTrip) return [1];
    const days = [...new Set(selectedTrip.itinerary.map((i) => i.day))];
    return days.length > 0 ? days.sort((a, b) => a - b) : [1];
  }, [selectedTrip]);

  // Keep active day aligned with the selected trip (defaults to last day).
  useEffect(() => {
    if (!selectedTrip) {
      setActiveDay(1);
      return;
    }
    const maxDay = existingDays.length > 0 ? Math.max(...existingDays) : 1;
    setActiveDay(maxDay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTrip?.id]);

  const handleAddDay = () => {
    if (!selectedTrip) return;
    if (!canMutateTrip(selectedTrip.id)) {
      readOnlyToast();
      return;
    }
    
    const maxDay = existingDays.length > 0 ? Math.max(...existingDays) : 0;
    const newDay = maxDay + 1;
    const { startDate, endDate } = calendarDateTimeRangeForTripDay(selectedTrip.startDate, newDay);

    // Add a placeholder item for the new day
    const newItem: Omit<ItineraryItem, "id"> = {
      day: newDay,
      order: 1,
      type: "note",
      title: `Dia ${newDay} - Planeamento`,
      description: "Adicione paragens e serviços a este dia",
      startDate,
      endDate,
      isBooked: false,
    };

    addItineraryItemIfOwner(selectedTrip.id, newItem);
    setActiveDay(newDay);

    toast({
      title: "Novo dia adicionado",
      description: `Dia ${newDay} foi criado no itinerário.`,
    });
  };

  const handleAddManualStop = (item: Omit<ItineraryItem, "id">) => {
    if (!selectedTrip) return;
    if (!canMutateTrip(selectedTrip.id)) {
      readOnlyToast();
      return;
    }

    // Calculate correct order within the day
    const itemsInDay = selectedTrip.itinerary.filter((i) => i.day === item.day);
    const order = itemsInDay.length + 1;

    addItineraryItemIfOwner(selectedTrip.id, { ...item, order });

    toast({
      title: "Paragem adicionada",
      description: `${item.title} foi adicionada ao Dia ${item.day}.`,
    });
  };

  const totalCost = selectedTrip?.itinerary.reduce((sum, item) => sum + (item.cost || 0), 0) || 0;
  const tripStatusOptions = useMemo(
    () =>
      Object.entries(tripStatusConfig).map(([value, cfg]) => ({
        value,
        label: cfg.label,
      })),
    []
  );

  const canEditSelected = Boolean(selectedTrip && canMutateTrip(selectedTrip.id));

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-hidden">
          {!selectedTrip ? (
            // Trip list view
            <div className="p-6 max-w-7xl mx-auto space-y-6 overflow-y-auto h-full">
              <div className="flex items-center justify-between animate-fade-in">
                <div>
                  <h1 className="font-display text-2xl font-bold text-foreground">
                    Roteiro Pessoal
                  </h1>
                  <p className="text-muted-foreground mt-1">
                    Crie e gira os seus roteiros de viagem personalizados
                  </p>
                </div>
                <Button onClick={() => setFormOpen(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Novo Roteiro
                </Button>
              </div>

              {isLoadingTrips ? (
                <div className="text-center py-16 animate-slide-up">
                  <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-muted-foreground" />
                  <h3 className="text-lg font-semibold text-foreground">A carregar roteiros…</h3>
                  <p className="text-muted-foreground mt-1">
                    A obter os seus roteiros guardados no servidor.
                  </p>
                </div>
              ) : tripsLoadError ? (
                <div className="text-center py-16 animate-slide-up">
                  <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold text-foreground">Não foi possível carregar</h3>
                  <p className="text-muted-foreground mt-1 mb-4">{tripsLoadError}</p>
                  <Button onClick={() => window.location.reload()} variant="outline">
                    Tentar novamente
                  </Button>
                </div>
              ) : trips.length === 0 ? (
                <div className="text-center py-16 animate-slide-up">
                  <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold text-foreground">
                    Nenhum roteiro criado
                  </h3>
                  <p className="text-muted-foreground mt-1 mb-4">
                    Comece a planear a sua próxima aventura
                  </p>
                  <Button onClick={() => setFormOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Criar Primeiro Roteiro
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up">
                  {trips.map((trip) => (
                    <div
                      key={trip.id}
                      className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => setSelectedTripId(trip.id)}
                    >
                      <div className="flex items-start gap-2 mb-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-foreground">{trip.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {trip.route.origin.name} → {trip.route.destination.name}
                          </p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1 pt-0.5 text-right max-w-[10rem]">
                          <Badge variant="outline" className="text-xs font-normal whitespace-nowrap">
                            <span className="mr-1" aria-hidden>
                              {visibilityConfig[trip.visibility].icon}
                            </span>
                            {visibilityConfig[trip.visibility].label}
                          </Badge>
                          {trip.visibility === "shared" && trip.sharedWithSummary ? (
                            <span className="text-[10px] text-muted-foreground leading-tight">
                              Com {trip.sharedWithSummary}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge className={cn("text-xs", tripStatusConfig[trip.status].color)}>
                          {tripStatusConfig[trip.status].label}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {trip.travelers} viajantes
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(trip.startDate).toLocaleDateString("pt-PT")}
                        </span>
                        {trip.totalBudget && (
                          <span className="flex items-center gap-1">
                            {trip.totalBudget.toLocaleString()} Akz
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            // Trip builder view
            <div className="flex h-full">
              {/* Left panel - Map */}
              <div className="flex-1 flex flex-col">
                <div className="p-4 border-b border-border flex flex-wrap items-center gap-2 sm:gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedTripId(null)}
                    className="gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </Button>

                  <div className="flex-1 min-w-[12rem]">
                    <h2 className="font-semibold text-foreground">{selectedTrip.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {selectedTrip.route.origin.name} → {selectedTrip.route.destination.name}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                    <Select
                      value={selectedTrip.status}
                      disabled={!canEditSelected}
                      onValueChange={(value) =>
                        updateTripIfOwner(selectedTrip.id, { status: value as CustomTrip["status"] })
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          "h-8 w-auto gap-2 border-0 px-2.5 py-1 text-xs font-medium shadow-none focus:ring-0",
                          tripStatusConfig[selectedTrip.status].color
                        )}
                        aria-label="Alterar status do roteiro"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="end" className="z-[2000]">
                        {tripStatusOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="flex flex-col items-end gap-0.5 text-right max-w-[11rem]">
                      <Badge variant="outline" className="text-xs font-normal whitespace-nowrap h-8 px-2.5">
                        <span className="mr-1" aria-hidden>
                          {visibilityConfig[selectedTrip.visibility].icon}
                        </span>
                        {visibilityConfig[selectedTrip.visibility].label}
                      </Badge>
                      {selectedTrip.visibility === "shared" && selectedTrip.sharedWithSummary ? (
                        <span className="text-[10px] text-muted-foreground leading-tight">
                          Com {selectedTrip.sharedWithSummary}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {!canEditSelected && (
                  <div className="px-4 py-2 text-center text-sm bg-muted/80 border-b border-border text-foreground">
                    Este roteiro foi <strong>partilhado consigo</strong> — só pode visualizar; o autor é quem pode
                    editar.
                  </div>
                )}

                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex-1 relative min-h-[260px]">
                  <TripMap
                    origin={selectedTrip.route.origin}
                    destination={selectedTrip.route.destination}
                    waypoints={selectedTrip.route.waypoints}
                    services={itineraryServicesOnMap}
                    addedPartnerServiceIds={addedPartnerServiceIds}
                    onServiceClick={canEditSelected ? handleAddService : undefined}
                    onWaypointAdd={
                      canEditSelected ? (wp) => handleAddStopToItinerary(wp) : undefined
                    }
                  />

                  {/* Waypoint input overlay */}
                  <div className="absolute top-4 left-4 right-4 flex gap-2 z-[1000]">
                    <Input
                      placeholder="Adicionar paragem (ex: Benguela, Lubango)"
                      value={waypointInput}
                      onChange={(e) => setWaypointInput(e.target.value)}
                      className="bg-card/95 backdrop-blur"
                      onKeyDown={(e) => e.key === "Enter" && canEditSelected && handleAddWaypoint()}
                      disabled={!canEditSelected || isGeocodingWaypoint}
                    />
                    <Button 
                      onClick={handleAddWaypoint} 
                      size="icon"
                      disabled={!canEditSelected || isGeocodingWaypoint || !waypointInput.trim()}
                    >
                      {isGeocodingWaypoint ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Navigation className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {/* Cost summary */}
                  <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur rounded-lg p-3 shadow-lg z-[1000]">
                    <p className="text-xs text-muted-foreground">Custo estimado</p>
                    <p className="text-xl font-bold text-foreground">{totalCost.toLocaleString()} Akz</p>
                    {selectedTrip.totalBudget && (
                      <p className="text-xs text-muted-foreground">
                        de {selectedTrip.totalBudget.toLocaleString()} Akz orçamento
                      </p>
                    )}
                  </div>
                  </div>

                  <div className="shrink-0 border-t border-border bg-muted/20 max-h-[220px] overflow-y-auto p-3 space-y-3">
                    <div>
                      <div className="text-xs font-semibold text-foreground">Paragens e fotos</div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Paragens intermédias no trajeto. As imagens ficam guardadas neste roteiro.
                      </p>
                    </div>
                    {selectedTrip.route.waypoints.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        Adicione paragens com o campo acima do mapa para poder anexar fotos.
                      </p>
                    ) : (
                      selectedTrip.route.waypoints.map((wp, index) => (
                        <div
                          key={`${wp.lat}-${wp.lng}-${wp.name}-${index}`}
                          className="rounded-lg border border-border bg-card p-2 space-y-2"
                        >
                          <div className="text-xs font-medium text-foreground">
                            Paragem {index + 1}: {wp.name}
                          </div>
                          <GeoPointPhotoStrip
                            compact
                            readOnly={!canEditSelected}
                            images={wp.images ?? []}
                            onChange={(next) => handleWaypointPhotosChange(index, next)}
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Middle panel - Itinerary */}
              <div className="w-80 border-l border-border flex flex-col bg-card">
                <div className="p-4 border-b border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Itinerário</h3>
                    <Badge variant="outline" className="text-xs">
                      {selectedTrip.itinerary.length} itens
                    </Badge>
                  </div>
                  
                  {/* Controls for adding days and stops */}
                  <ItineraryControls
                    existingDays={existingDays}
                    onAddDay={handleAddDay}
                    onAddStop={handleAddManualStop}
                    activeDay={activeDay}
                    onActiveDayChange={setActiveDay}
                    totalItems={selectedTrip.itinerary.length}
                    tripStartDate={selectedTrip.startDate}
                    readOnly={!canEditSelected}
                  />
                  
                  <p className="text-xs text-muted-foreground">
                    💡 Arraste serviços do painel para o itinerário. No mapa, os pinos de parceiros só aparecem depois de os adicionar (e se estiverem no corredor da rota).
                  </p>
                  {nearbyServices.length > 0 && (
                    <p className="text-xs text-primary font-medium">
                      📍 {nearbyServices.length} serviço(s) encontrado(s) a menos de 5km da rota
                    </p>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  <ItineraryBuilder
                    items={selectedTrip.itinerary}
                    onReorder={handleReorderItinerary}
                    onUpdate={handleUpdateItem}
                    onRemove={handleRemoveItem}
                    onDropService={handleAddService}
                    readOnly={!canEditSelected}
                  />
                </div>
              </div>

              {/* Right panel - Services */}
              <div className="w-80 border-l border-border bg-muted/30">
                <ServiceSuggestionsPanel
                  services={nearbyServices}
                  onAddService={handleAddService}
                  addedServiceIds={addedPartnerServiceIds}
                  readOnly={!canEditSelected}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      <TripFormDialog open={formOpen} onOpenChange={setFormOpen} onSubmit={handleCreateTrip} />
    </div>
  );
};

export default TripBuilder;
