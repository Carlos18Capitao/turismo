import { useState } from "react";
import { Search, Plus, Star, MapPin, Filter, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PartnerService, ServiceType, serviceTypeLabels, serviceTypeIcons } from "@/types/trip";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";

interface ServiceSuggestionsPanelProps {
  services: PartnerService[];
  onAddService: (service: PartnerService) => void;
  onServiceHover?: (service: PartnerService | null) => void;
  /** IDs of partner services already in the itinerary (no duplicate adds). */
  addedServiceIds?: ReadonlySet<string>;
  /** When true, cannot add services to the trip (e.g. shared trip viewer). */
  readOnly?: boolean;
}

export const ServiceSuggestionsPanel = ({
  services,
  onAddService,
  onServiceHover,
  addedServiceIds,
  readOnly = false,
}: ServiceSuggestionsPanelProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ServiceType | "all">("all");

  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.location.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || service.type === typeFilter;
    return matchesSearch && matchesType;
  });

  // Group by type
  const groupedServices = filteredServices.reduce((acc, service) => {
    if (!acc[service.type]) acc[service.type] = [];
    acc[service.type].push(service);
    return acc;
  }, {} as Record<ServiceType, PartnerService[]>);

  // Check if we have nearby services (with distance info)
  const hasNearbyServices = services.some(s => s.distanceFromRoute !== undefined);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Serviços Parceiros
          </h3>
          <Badge variant="secondary" className="text-xs">
            {filteredServices.length} disponíveis
          </Badge>
        </div>

        {/* Distance info banner */}
        {hasNearbyServices && (
          <div className="bg-success/10 border border-success/20 rounded-lg p-2.5 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-success" />
            <p className="text-xs text-success font-medium">
              Serviços filtrados a menos de 5km da rota
            </p>
          </div>
        )}

        {/* Onboarding tip */}
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 text-xs">
          <p className="font-medium text-primary mb-1">💡 Como adicionar serviços:</p>
          <ul className="text-muted-foreground space-y-1">
            <li>• <span className="text-foreground">Arraste</span> um serviço para o itinerário</li>
            <li>• <span className="text-foreground">Clique "Adicionar"</span> no serviço</li>
            <li>• <span className="text-foreground">Clique no mapa</span> nos ícones 🏨🍽️🎯</li>
          </ul>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar serviços..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as ServiceType | "all")}>
          <SelectTrigger>
            <SelectValue placeholder="Filtrar por tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            {(Object.keys(serviceTypeLabels) as ServiceType[]).map((type) => (
              <SelectItem key={type} value={type}>
                {serviceTypeIcons[type]} {serviceTypeLabels[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {filteredServices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhum serviço encontrado</p>
              <p className="text-xs mt-1">
                {hasNearbyServices 
                  ? "Nenhum serviço dentro de 5km da rota"
                  : "Tente ajustar os filtros"
                }
              </p>
            </div>
          ) : (
            (Object.keys(groupedServices) as ServiceType[]).map((type) => (
              <div key={type} className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <span>{serviceTypeIcons[type]}</span>
                  {serviceTypeLabels[type]}
                  <Badge variant="secondary" className="text-xs">
                    {groupedServices[type].length}
                  </Badge>
                </h4>
                
                <div className="space-y-2">
                  {groupedServices[type].map((service) => {
                    const isAdded = addedServiceIds?.has(service.id) ?? false;
                    return (
                    <div
                      key={service.id}
                      className={cn(
                        "p-3 rounded-lg border border-border bg-card",
                        "transition-all",
                        isAdded
                          ? "opacity-60 cursor-default"
                          : "hover:border-primary/50 hover:shadow-sm cursor-pointer"
                      )}
                      onMouseEnter={() => onServiceHover?.(service)}
                      onMouseLeave={() => onServiceHover?.(null)}
                      draggable={!isAdded}
                      onDragStart={(e) => {
                        if (isAdded) {
                          e.preventDefault();
                          return;
                        }
                        e.dataTransfer.setData("service", JSON.stringify(service));
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {service.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {service.location.name}
                            </p>
                            {service.distanceFromRoute !== undefined && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-success/10 text-success border-success/20">
                                {service.distanceFromRoute} km
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-warning">
                          <Star className="w-3 h-3 fill-current" />
                          {service.rating.toFixed(1)}
                        </div>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {service.description}
                      </p>
                      
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-semibold text-foreground">
                          {formatCurrency(service.priceRange.min)}
                          {service.priceRange.max > service.priceRange.min && (
                            <span className="text-xs font-normal text-muted-foreground">
                              {" "}- {formatCurrency(service.priceRange.max)}
                            </span>
                          )}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          disabled={isAdded || readOnly}
                          onClick={() => !isAdded && !readOnly && onAddService(service)}
                        >
                          <Plus className="w-3 h-3" />
                          {isAdded ? "No roteiro" : readOnly ? "Só leitura" : "Adicionar"}
                        </Button>
                      </div>
                      
                      {service.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {service.amenities.slice(0, 3).map((amenity) => (
                            <Badge
                              key={amenity}
                              variant="secondary"
                              className="text-[10px] px-1.5 py-0"
                            >
                              {amenity}
                            </Badge>
                          ))}
                          {service.amenities.length > 3 && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              +{service.amenities.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
