import { Package, Plane, Hotel, Car, MapPin, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
  to: string;
}

const actions: QuickAction[] = [
  {
    icon: <Package className="w-5 h-5" />,
    label: "Novo Pacote",
    description: "Criar pacote turístico",
    color: "bg-primary/10 text-primary hover:bg-primary/20",
    to: "/products?action=create&type=package",
  },
  {
    icon: <Plane className="w-5 h-5" />,
    label: "Adicionar Voo",
    description: "Importar do GDS",
    color: "bg-accent/10 text-accent hover:bg-accent/20",
    to: "/products?action=create&type=flight",
  },
  {
    icon: <Hotel className="w-5 h-5" />,
    label: "Novo Hotel",
    description: "Adicionar alojamento",
    color: "bg-success/10 text-success hover:bg-success/20",
    to: "/products?action=create&type=hotel",
  },
  {
    icon: <Car className="w-5 h-5" />,
    label: "Rent-a-Car",
    description: "Gerir frota",
    color: "bg-warning/10 text-warning hover:bg-warning/20",
    to: "/products?type=car",
  },
  {
    icon: <MapPin className="w-5 h-5" />,
    label: "Atividade",
    description: "Excursão ou tour",
    color: "bg-purple-100 text-purple-700 hover:bg-purple-200",
    to: "/products?action=create&type=activity",
  },
  {
    icon: <Tag className="w-5 h-5" />,
    label: "Promoção",
    description: "Definir desconto",
    color: "bg-pink-100 text-pink-700 hover:bg-pink-200",
    to: "/financial",
  },
];

export const QuickActions = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-6 animate-slide-up">
      <h2 className="font-display font-semibold text-lg text-foreground mb-4">
        Ações Rápidas
      </h2>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => navigate(action.to)}
            className={cn(
              "flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-200 hover:scale-105",
              action.color
            )}
          >
            {action.icon}
            <span className="font-medium text-sm">{action.label}</span>
            <span className="text-xs opacity-70">{action.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
