import { useState, useMemo } from "react";
import { Search, Plus, X, Package, Calculator, PenLine } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Product, typeColors, typeLabels, PackagePricingMode } from "@/types/product";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";

interface PackageActivitiesTabProps {
  activityIds: string[];
  onActivityIdsChange: (ids: string[]) => void;
  pricingMode: PackagePricingMode;
  onPricingModeChange: (mode: PackagePricingMode) => void;
  allProducts: Product[];
  onCalculatedPriceChange?: (price: number) => void;
}

export const PackageActivitiesTab = ({
  activityIds,
  onActivityIdsChange,
  pricingMode,
  onPricingModeChange,
  allProducts,
  onCalculatedPriceChange,
}: PackageActivitiesTabProps) => {
  const [search, setSearch] = useState("");

  // Only activities can be added to packages
  const availableActivities = useMemo(
    () =>
      allProducts.filter(
        (p) => p.type === "activity" && !activityIds.includes(p.id)
      ),
    [allProducts, activityIds]
  );

  const selectedActivities = useMemo(
    () => activityIds.map((id) => allProducts.find((p) => p.id === id)).filter(Boolean) as Product[],
    [allProducts, activityIds]
  );

  const calculatedTotal = useMemo(
    () => selectedActivities.reduce((sum, a) => sum + a.price, 0),
    [selectedActivities]
  );

  // Notify parent of calculated price changes
  useMemo(() => {
    if (pricingMode === "calculated") {
      onCalculatedPriceChange?.(calculatedTotal);
    }
  }, [calculatedTotal, pricingMode, onCalculatedPriceChange]);

  const filteredAvailable = availableActivities.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.supplier.toLowerCase().includes(search.toLowerCase())
  );

  const addActivity = (id: string) => {
    if (!activityIds.includes(id)) {
      onActivityIdsChange([...activityIds, id]);
    }
  };

  const removeActivity = (id: string) => {
    onActivityIdsChange(activityIds.filter((aid) => aid !== id));
  };

  return (
    <div className="space-y-5">
      {/* Pricing mode toggle */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
        <div className="flex items-center gap-2">
          {pricingMode === "calculated" ? (
            <Calculator className="w-4 h-4 text-primary" />
          ) : (
            <PenLine className="w-4 h-4 text-primary" />
          )}
          <div>
            <p className="text-sm font-medium text-foreground">
              {pricingMode === "calculated" ? "Preço calculado automaticamente" : "Preço manual"}
            </p>
            <p className="text-xs text-muted-foreground">
              {pricingMode === "calculated"
                ? `Soma das atividades: ${formatCurrency(calculatedTotal)}`
                : "Defina o preço na aba Básico"}
            </p>
          </div>
        </div>
        <Switch
          checked={pricingMode === "calculated"}
          onCheckedChange={(checked) =>
            onPricingModeChange(checked ? "calculated" : "manual")
          }
        />
      </div>

      {/* Selected activities */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Package className="w-4 h-4" />
          Atividades no Pacote ({selectedActivities.length})
        </h3>

        {selectedActivities.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
            <Package className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Nenhuma atividade adicionada.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Selecione atividades da lista abaixo.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {activity.coverImage ? (
                    <img
                      src={activity.coverImage}
                      alt={activity.name}
                      className="w-10 h-10 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center">
                      <Package className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">{activity.name}</p>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs px-1.5 py-0.5 rounded", typeColors[activity.type])}>
                        {typeLabels[activity.type]}
                      </span>
                      <span className="text-xs text-muted-foreground">{activity.supplier}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-foreground">
                    {formatCurrency(activity.price)}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => removeActivity(activity.id)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Available activities to add */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Atividades Disponíveis
        </h3>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar atividades..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="max-h-[240px] overflow-y-auto space-y-2">
          {filteredAvailable.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">
              {availableActivities.length === 0
                ? "Todas as atividades já foram adicionadas ou não existem atividades no catálogo."
                : "Nenhuma atividade encontrada."}
            </p>
          ) : (
            filteredAvailable.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {activity.coverImage ? (
                    <img
                      src={activity.coverImage}
                      alt={activity.name}
                      className="w-9 h-9 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center">
                      <Package className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">{activity.name}</p>
                    <span className="text-xs text-muted-foreground">{activity.supplier}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(activity.price)}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1"
                    onClick={() => addActivity(activity.id)}
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
