import { Check, Plus } from "lucide-react";
import { BookingExtra } from "@/types/booking";
import { formatCurrency } from "@/lib/currency";

interface StepExtrasProps {
  extras: Omit<BookingExtra, "quantity">[];
  selectedExtras: BookingExtra[];
  quantity: number;
  onToggleExtra: (extraId: string) => void;
}

export const StepExtras = ({
  extras,
  selectedExtras,
  quantity,
  onToggleExtra,
}: StepExtrasProps) => {
  const isSelected = (extraId: string) =>
    selectedExtras.some((e) => e.id === extraId);

  const totalExtras = selectedExtras.reduce(
    (sum, extra) => sum + extra.price * extra.quantity,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Serviços Adicionais
        </h2>
        <p className="text-muted-foreground">
          Adicione extras para melhorar a sua experiência (opcional)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {extras.map((extra) => {
          const selected = isSelected(extra.id);
          return (
            <div
              key={extra.id}
              onClick={() => onToggleExtra(extra.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{extra.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {extra.description}
                  </p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {selected ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  por pessoa × {quantity}
                </span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(extra.price * quantity)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {selectedExtras.length > 0 && (
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <h4 className="font-medium text-foreground mb-3">Extras selecionados</h4>
          <div className="space-y-2">
            {selectedExtras.map((extra) => (
              <div
                key={extra.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-muted-foreground">
                  {extra.name} × {extra.quantity}
                </span>
                <span className="font-medium text-foreground">
                  {formatCurrency(extra.price * extra.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-primary/20 flex items-center justify-between">
              <span className="font-medium text-foreground">Total Extras</span>
              <span className="font-bold text-primary">
                {formatCurrency(totalExtras)}
              </span>
            </div>
          </div>
        </div>
      )}

      {selectedExtras.length === 0 && (
        <p className="text-center text-muted-foreground py-4">
          Nenhum extra selecionado. Pode continuar sem extras.
        </p>
      )}
    </div>
  );
};
