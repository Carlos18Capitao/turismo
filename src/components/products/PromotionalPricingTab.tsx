import { Plus, Trash2, Tag, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { PromotionalPrice } from "@/types/product";
import { CURRENCY_SYMBOL } from "@/lib/currency";

interface PromotionalPricingTabProps {
  promotionalPrices: PromotionalPrice[];
  onUpdate: (prices: PromotionalPrice[]) => void;
}

export const PromotionalPricingTab = ({ promotionalPrices, onUpdate }: PromotionalPricingTabProps) => {
  const addPromotion = () => {
    onUpdate([
      ...promotionalPrices,
      {
        id: crypto.randomUUID(),
        name: "",
        code: "",
        discountType: "percentage",
        discountValue: 10,
        startDate: "",
        endDate: "",
        minQuantity: 1,
        maxUses: 100,
        currentUses: 0,
        isActive: true,
      },
    ]);
  };

  const updatePromotion = (index: number, field: keyof PromotionalPrice, value: string | number | boolean) => {
    const updated = [...promotionalPrices];
    updated[index] = { ...updated[index], [field]: value };
    onUpdate(updated);
  };

  const removePromotion = (index: number) => {
    onUpdate(promotionalPrices.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Promoções</p>
          <p className="text-xs text-muted-foreground">
            Configure descontos e códigos promocionais.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addPromotion}>
          <Plus className="w-4 h-4 mr-1" /> Adicionar Promoção
        </Button>
      </div>

      <div className="space-y-4">
        {promotionalPrices.map((promo, index) => (
          <div
            key={promo.id}
            className="p-4 border border-border rounded-lg bg-muted/30 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" />
                <Input
                  value={promo.name}
                  onChange={(e) => updatePromotion(index, "name", e.target.value)}
                  placeholder="Nome da promoção (ex: Black Friday)"
                  className="w-[220px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={promo.isActive}
                  onCheckedChange={(checked) => updatePromotion(index, "isActive", checked)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => removePromotion(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Código Promocional</label>
                <Input
                  value={promo.code || ""}
                  onChange={(e) => updatePromotion(index, "code", e.target.value.toUpperCase())}
                  placeholder="PROMO20"
                  className="font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Tipo</label>
                  <Select
                    value={promo.discountType}
                    onValueChange={(v) => updatePromotion(index, "discountType", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">
                        <span className="flex items-center gap-1">
                          <Percent className="w-3 h-3" /> Percentagem
                        </span>
                      </SelectItem>
                      <SelectItem value="fixed">
                        <span className="flex items-center gap-1">
                          {CURRENCY_SYMBOL} Valor Fixo
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    Desconto {promo.discountType === "percentage" ? "(%)" : `(${CURRENCY_SYMBOL})`}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={promo.discountValue}
                    onChange={(e) => updatePromotion(index, "discountValue", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Data Início</label>
                <Input
                  type="date"
                  value={promo.startDate}
                  onChange={(e) => updatePromotion(index, "startDate", e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Data Fim</label>
                <Input
                  type="date"
                  value={promo.endDate}
                  onChange={(e) => updatePromotion(index, "endDate", e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Qtd. Mínima</label>
                <Input
                  type="number"
                  min={1}
                  value={promo.minQuantity || 1}
                  onChange={(e) => updatePromotion(index, "minQuantity", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Máx. Usos</label>
                <Input
                  type="number"
                  min={1}
                  value={promo.maxUses || 100}
                  onChange={(e) => updatePromotion(index, "maxUses", Number(e.target.value))}
                />
              </div>
            </div>

            {/* Usage Progress */}
            {promo.maxUses && promo.maxUses > 0 && (
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Utilizações</span>
                  <span>{promo.currentUses} / {promo.maxUses}</span>
                </div>
                <Progress
                  value={(promo.currentUses / promo.maxUses) * 100}
                  className="h-2"
                />
              </div>
            )}
          </div>
        ))}

        {promotionalPrices.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Tag className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma promoção configurada.</p>
            <p className="text-xs">Adicione promoções para atrair mais clientes.</p>
          </div>
        )}
      </div>
    </div>
  );
};
