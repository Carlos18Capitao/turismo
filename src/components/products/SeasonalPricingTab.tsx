import { Plus, Trash2, Calendar, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SeasonalPrice } from "@/types/product";

interface SeasonalPricingTabProps {
  seasonalPrices: SeasonalPrice[];
  onUpdate: (prices: SeasonalPrice[]) => void;
}

export const SeasonalPricingTab = ({ seasonalPrices, onUpdate }: SeasonalPricingTabProps) => {
  const addSeasonalPrice = () => {
    onUpdate([
      ...seasonalPrices,
      {
        id: crypto.randomUUID(),
        name: "",
        startDate: "",
        endDate: "",
        priceModifier: 0,
        isActive: true,
      },
    ]);
  };

  const updateSeasonalPrice = (index: number, field: keyof SeasonalPrice, value: string | number | boolean) => {
    const updated = [...seasonalPrices];
    updated[index] = { ...updated[index], [field]: value };
    onUpdate(updated);
  };

  const removeSeasonalPrice = (index: number) => {
    onUpdate(seasonalPrices.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Preços Sazonais</p>
          <p className="text-xs text-muted-foreground">
            Configure ajustes de preço para diferentes épocas do ano.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addSeasonalPrice}>
          <Plus className="w-4 h-4 mr-1" /> Adicionar Época
        </Button>
      </div>

      <div className="space-y-3">
        {seasonalPrices.map((season, index) => (
          <div
            key={season.id}
            className="p-4 border border-border rounded-lg bg-muted/30 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <Input
                  value={season.name}
                  onChange={(e) => updateSeasonalPrice(index, "name", e.target.value)}
                  placeholder="Nome da época (ex: Alta Temporada)"
                  className="w-[220px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={season.isActive}
                  onCheckedChange={(checked) => updateSeasonalPrice(index, "isActive", checked)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => removeSeasonalPrice(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Data Início</label>
                <Input
                  type="date"
                  value={season.startDate}
                  onChange={(e) => updateSeasonalPrice(index, "startDate", e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Data Fim</label>
                <Input
                  type="date"
                  value={season.endDate}
                  onChange={(e) => updateSeasonalPrice(index, "endDate", e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Ajuste (%)</label>
                <div className="relative">
                  <Input
                    type="number"
                    value={season.priceModifier}
                    onChange={(e) => updateSeasonalPrice(index, "priceModifier", Number(e.target.value))}
                    className="pr-8"
                  />
                  {season.priceModifier !== 0 && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2">
                      {season.priceModifier > 0 ? (
                        <TrendingUp className="w-4 h-4 text-destructive" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-success" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {seasonalPrices.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum preço sazonal configurado.</p>
            <p className="text-xs">Adicione épocas para ajustar preços automaticamente.</p>
          </div>
        )}
      </div>
    </div>
  );
};
