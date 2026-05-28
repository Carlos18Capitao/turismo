import { Calendar, Users, Tag } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Product, typeLabels } from "@/types/product";
import { formatCurrency, CURRENCY_SYMBOL } from "@/lib/currency";

interface StepProductSelectionProps {
  product: Product;
  selectedVariant: string | undefined;
  onVariantChange: (variantId: string) => void;
  checkIn: string;
  onCheckInChange: (date: string) => void;
  checkOut: string;
  onCheckOutChange: (date: string) => void;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  basePrice: number;
}

export const StepProductSelection = ({
  product,
  selectedVariant,
  onVariantChange,
  checkIn,
  onCheckInChange,
  checkOut,
  onCheckOutChange,
  quantity,
  onQuantityChange,
  basePrice,
}: StepProductSelectionProps) => {
  const datesReadOnly = product.type === "activity";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Selecione as opções
        </h2>
        <p className="text-muted-foreground">
          Configure a sua reserva para {product.name}
        </p>
      </div>

      {/* Product Summary */}
      <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-4">
        <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Tag className="w-8 h-8" />
            </div>
          )}
        </div>
        <div>
          <Badge variant="secondary" className="mb-1">
            {typeLabels[product.type]}
          </Badge>
          <h3 className="font-semibold text-foreground">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{product.supplier}</p>
        </div>
      </div>

      {/* Variant Selection */}
      {product.variants.length > 0 && (
        <div className="space-y-3">
          <Label className="text-base font-medium">Escolha a variante</Label>
          <RadioGroup
            value={selectedVariant}
            onValueChange={onVariantChange}
            className="grid gap-3"
          >
            {product.variants.map((variant) => (
              <div
                key={variant.id}
                className={`flex items-center justify-between p-4 rounded-lg border transition-colors cursor-pointer ${
                  selectedVariant === variant.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
                onClick={() => onVariantChange(variant.id)}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem value={variant.id} id={variant.id} />
                  <div>
                    <Label htmlFor={variant.id} className="font-medium cursor-pointer">
                      {variant.name}
                    </Label>
                    {variant.description && (
                      <p className="text-sm text-muted-foreground">
                        {variant.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-foreground">
                    {formatCurrency(product.price + variant.priceModifier)}
                  </p>
                  {variant.priceModifier !== 0 && (
                    <p className="text-xs text-muted-foreground">
                      {variant.priceModifier > 0 ? "+" : ""}{variant.priceModifier.toLocaleString()} {CURRENCY_SYMBOL}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </RadioGroup>
        </div>
      )}

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="checkIn" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Data de Entrada
          </Label>
          <Input
            id="checkIn"
            type="date"
            value={checkIn}
            onChange={(e) => onCheckInChange(e.target.value)}
            min={datesReadOnly ? undefined : new Date().toISOString().split("T")[0]}
            readOnly={datesReadOnly}
            disabled={datesReadOnly}
            className={datesReadOnly ? "bg-muted cursor-default" : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="checkOut" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Data de Saída
          </Label>
          <Input
            id="checkOut"
            type="date"
            value={checkOut}
            onChange={(e) => onCheckOutChange(e.target.value)}
            min={datesReadOnly ? undefined : checkIn || new Date().toISOString().split("T")[0]}
            readOnly={datesReadOnly}
            disabled={datesReadOnly}
            className={datesReadOnly ? "bg-muted cursor-default" : undefined}
          />
        </div>
      </div>

      {/* Quantity */}
      <div className="space-y-2">
        <Label htmlFor="quantity" className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          Número de Viajantes
        </Label>
        <Input
          id="quantity"
          type="number"
          min={1}
          max={product.availability}
          value={quantity}
          onChange={(e) => onQuantityChange(parseInt(e.target.value) || 1)}
        />
        <p className="text-sm text-muted-foreground">
          {product.availability} lugares disponíveis
        </p>
      </div>

      {/* Price Summary */}
      <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Preço por pessoa</p>
            <p className="text-lg font-semibold text-foreground">
              {formatCurrency(basePrice)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Subtotal ({quantity} viajantes)</p>
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(basePrice * quantity)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
