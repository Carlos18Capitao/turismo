import { Search, Calendar, Users, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { SearchFilters } from "@/types/booking";
import { CURRENCY_SYMBOL } from "@/lib/currency";

interface SearchFiltersPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onSearch: () => void;
}

export const SearchFiltersPanel = ({
  filters,
  onFiltersChange,
  onSearch,
}: SearchFiltersPanelProps) => {
  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Pesquisa Avançada</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Destination */}
        <div className="space-y-2">
          <Label htmlFor="destination">Destino</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="destination"
              placeholder="Para onde vai?"
              value={filters.destination}
              onChange={(e) => updateFilter("destination", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Check-in */}
        <div className="space-y-2">
          <Label htmlFor="checkIn">Data de Entrada</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="checkIn"
              type="date"
              value={filters.checkIn}
              onChange={(e) => updateFilter("checkIn", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Check-out */}
        <div className="space-y-2">
          <Label htmlFor="checkOut">Data de Saída</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="checkOut"
              type="date"
              value={filters.checkOut}
              onChange={(e) => updateFilter("checkOut", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Guests */}
        <div className="space-y-2">
          <Label htmlFor="guests">Viajantes</Label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="guests"
              type="number"
              min={1}
              max={20}
              value={filters.guests}
              onChange={(e) => updateFilter("guests", parseInt(e.target.value) || 1)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Product Type */}
        <div className="space-y-2">
          <Label>Tipo de Produto</Label>
          <Select
            value={filters.productType}
            onValueChange={(value) => updateFilter("productType", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="roteiro">Roteiros públicos</SelectItem>
              <SelectItem value="package">Pacotes</SelectItem>
              <SelectItem value="flight">Voos</SelectItem>
              <SelectItem value="hotel">Hotéis</SelectItem>
              <SelectItem value="car">Aluguer de Carros</SelectItem>
              <SelectItem value="activity">Atividades</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Price Range */}
        <div className="space-y-2 md:col-span-2">
          <Label>
            Faixa de Preço: {filters.minPrice.toLocaleString()} {CURRENCY_SYMBOL} - {filters.maxPrice.toLocaleString()} {CURRENCY_SYMBOL}
          </Label>
          <div className="pt-2">
            <Slider
              value={[filters.minPrice, filters.maxPrice]}
              onValueChange={([min, max]) => {
                updateFilter("minPrice", min);
                updateFilter("maxPrice", max);
              }}
              min={0}
              max={1000000}
              step={10000}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Select
          value={filters.sortBy}
          onValueChange={(value: SearchFilters["sortBy"]) =>
            updateFilter("sortBy", value)
          }
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Ordenar por" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price_asc">Preço: Menor para Maior</SelectItem>
            <SelectItem value="price_desc">Preço: Maior para Menor</SelectItem>
            <SelectItem value="name">Nome A-Z</SelectItem>
            <SelectItem value="availability">Disponibilidade</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={onSearch} className="gap-2">
          <Search className="w-4 h-4" />
          Pesquisar
        </Button>
      </div>
    </div>
  );
};
