import { Customer, segmentConfig } from "@/types/customer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  Star,
  Calendar,
  CreditCard,
  Eye,
  MessageSquare,
  Pencil,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { formatCurrency } from "@/lib/currency";

interface CustomerCardProps {
  customer: Customer;
  onView: (customer: Customer) => void;
  onContact: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export const CustomerCard = ({ customer, onView, onContact, onEdit, onDelete }: CustomerCardProps) => {
  const segment = segmentConfig[customer.segment];

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {customer.firstName[0]}{customer.lastName[0]}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                {customer.firstName} {customer.lastName}
              </h3>
              <div className="flex flex-wrap gap-1 mt-1">
                <Badge className={segment.color}>{segment.label}</Badge>
                {customer.userId ? (
                  <Badge variant="outline" className="text-xs">
                    Portal
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="font-medium">{customer.averageRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <span className="truncate">{customer.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            <span>{customer.phone === "-" ? "Por definir" : customer.phone}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-t border-border">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{customer.totalBookings}</div>
            <div className="text-xs text-muted-foreground">Reservas</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(customer.totalSpent)}
            </div>
            <div className="text-xs text-muted-foreground">Total Gasto</div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>
              Última atividade: {format(new Date(customer.lastActivityAt), "dd MMM yyyy", { locale: pt })}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <CreditCard className="w-3 h-3" />
            <span>{customer.loyaltyPoints} pts</span>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onView(customer)}>
            <Eye className="w-4 h-4 mr-1" />
            Ver Perfil
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(customer)}>
            <Pencil className="w-4 h-4 mr-1" />
            Editar
          </Button>
          <Button size="sm" className="flex-1" onClick={() => onContact(customer)}>
            <MessageSquare className="w-4 h-4 mr-1" />
            Contactar
          </Button>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full mt-2 text-destructive border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(customer)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Eliminar
        </Button>
      </CardContent>
    </Card>
  );
};
