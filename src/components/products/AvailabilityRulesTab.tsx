import { Plus, Trash2, Calendar, Clock, AlertTriangle, Zap } from "lucide-react";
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
import { AvailabilityRule, ruleTypeLabels } from "@/types/product";

interface AvailabilityRulesTabProps {
  availabilityRules: AvailabilityRule[];
  onUpdate: (rules: AvailabilityRule[]) => void;
}

const ruleIcons: Record<AvailabilityRule["type"], React.ReactNode> = {
  blackout: <AlertTriangle className="w-4 h-4 text-destructive" />,
  minimum_stay: <Calendar className="w-4 h-4 text-primary" />,
  maximum_stay: <Calendar className="w-4 h-4 text-warning" />,
  advance_booking: <Clock className="w-4 h-4 text-accent" />,
  last_minute: <Zap className="w-4 h-4 text-success" />,
};

export const AvailabilityRulesTab = ({ availabilityRules, onUpdate }: AvailabilityRulesTabProps) => {
  const addRule = () => {
    onUpdate([
      ...availabilityRules,
      {
        id: crypto.randomUUID(),
        name: "",
        type: "blackout",
        startDate: "",
        endDate: "",
        value: undefined,
        isActive: true,
      },
    ]);
  };

  const updateRule = (index: number, field: keyof AvailabilityRule, value: string | number | boolean | undefined) => {
    const updated = [...availabilityRules];
    updated[index] = { ...updated[index], [field]: value };
    onUpdate(updated);
  };

  const removeRule = (index: number) => {
    onUpdate(availabilityRules.filter((_, i) => i !== index));
  };

  const needsDates = (type: AvailabilityRule["type"]) => 
    ["blackout", "minimum_stay", "maximum_stay"].includes(type);

  const needsValue = (type: AvailabilityRule["type"]) => 
    ["minimum_stay", "maximum_stay", "advance_booking", "last_minute"].includes(type);

  const getValueLabel = (type: AvailabilityRule["type"]) => {
    switch (type) {
      case "minimum_stay":
      case "maximum_stay":
        return "Noites";
      case "advance_booking":
        return "Horas Antecedência";
      case "last_minute":
        return "Horas antes";
      default:
        return "Valor";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Regras de Disponibilidade</p>
          <p className="text-xs text-muted-foreground">
            Configure restrições e regras de reserva.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addRule}>
          <Plus className="w-4 h-4 mr-1" /> Adicionar Regra
        </Button>
      </div>

      <div className="space-y-3">
        {availabilityRules.map((rule, index) => (
          <div
            key={rule.id}
            className="p-4 border border-border rounded-lg bg-muted/30 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {ruleIcons[rule.type]}
                <Input
                  value={rule.name}
                  onChange={(e) => updateRule(index, "name", e.target.value)}
                  placeholder="Nome da regra"
                  className="w-[200px]"
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={rule.isActive}
                  onCheckedChange={(checked) => updateRule(index, "isActive", checked)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => removeRule(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Tipo de Regra</label>
                <Select
                  value={rule.type}
                  onValueChange={(v) => updateRule(index, "type", v as AvailabilityRule["type"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ruleTypeLabels) as AvailabilityRule["type"][]).map((type) => (
                      <SelectItem key={type} value={type}>
                        <span className="flex items-center gap-2">
                          {ruleIcons[type]}
                          {ruleTypeLabels[type]}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {needsDates(rule.type) && (
                <>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Data Início</label>
                    <Input
                      type="date"
                      value={rule.startDate || ""}
                      onChange={(e) => updateRule(index, "startDate", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Data Fim</label>
                    <Input
                      type="date"
                      value={rule.endDate || ""}
                      onChange={(e) => updateRule(index, "endDate", e.target.value)}
                    />
                  </div>
                </>
              )}

              {needsValue(rule.type) && (
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{getValueLabel(rule.type)}</label>
                  <Input
                    type="number"
                    min={1}
                    value={rule.value || ""}
                    onChange={(e) => updateRule(index, "value", e.target.value ? Number(e.target.value) : undefined)}
                  />
                </div>
              )}
            </div>

            {/* Rule Description */}
            <div className="text-xs text-muted-foreground bg-muted/50 rounded p-2">
              {rule.type === "blackout" && "Bloqueia reservas durante o período especificado."}
              {rule.type === "minimum_stay" && `Exige estadia mínima de ${rule.value || "X"} noites durante o período.`}
              {rule.type === "maximum_stay" && `Limita estadia máxima a ${rule.value || "X"} noites durante o período.`}
              {rule.type === "advance_booking" && `Reservas devem ser feitas com ${rule.value || "X"} horas de antecedência.`}
              {rule.type === "last_minute" && `Permite reservas de última hora até ${rule.value || "X"} horas antes.`}
            </div>
          </div>
        ))}

        {availabilityRules.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma regra de disponibilidade configurada.</p>
            <p className="text-xs">Adicione regras para controlar quando e como os clientes podem reservar.</p>
          </div>
        )}
      </div>
    </div>
  );
};
