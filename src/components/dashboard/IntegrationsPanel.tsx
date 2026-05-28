import { Check, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Integration {
  id: string;
  name: string;
  type: "gds" | "hotel" | "airline" | "other";
  status: "connected" | "error" | "syncing";
  lastSync: string;
  logo: string;
}

const integrations: Integration[] = [
  {
    id: "1",
    name: "Amadeus GDS",
    type: "gds",
    status: "connected",
    lastSync: "Há 2 min",
    logo: "A",
  },
  {
    id: "2",
    name: "Sabre",
    type: "gds",
    status: "connected",
    lastSync: "Há 5 min",
    logo: "S",
  },
  {
    id: "3",
    name: "Booking.com",
    type: "hotel",
    status: "syncing",
    lastSync: "A sincronizar...",
    logo: "B",
  },
  {
    id: "4",
    name: "Expedia API",
    type: "hotel",
    status: "error",
    lastSync: "Erro de conexão",
    logo: "E",
  },
];

const statusConfig = {
  connected: {
    icon: Check,
    className: "text-success bg-success/10",
    label: "Conectado",
  },
  error: {
    icon: AlertCircle,
    className: "text-destructive bg-destructive/10",
    label: "Erro",
  },
  syncing: {
    icon: RefreshCw,
    className: "text-primary bg-primary/10 animate-spin",
    label: "Sincronizando",
  },
};

export const IntegrationsPanel = () => {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden animate-slide-up">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground">
              Integrações
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Estado das conexões com fornecedores
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Sincronizar
          </Button>
        </div>
      </div>

      <div className="divide-y divide-border">
        {integrations.map((integration) => {
          const StatusIcon = statusConfig[integration.status].icon;
          
          return (
            <div
              key={integration.id}
              className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center font-display font-bold text-foreground">
                {integration.logo}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{integration.name}</p>
                <p className="text-sm text-muted-foreground">{integration.lastSync}</p>
              </div>
              
              <div
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                  statusConfig[integration.status].className
                )}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                {statusConfig[integration.status].label}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-muted/30 border-t border-border">
        <Button variant="ghost" className="w-full text-primary hover:text-primary">
          + Adicionar Integração
        </Button>
      </div>
    </div>
  );
};
