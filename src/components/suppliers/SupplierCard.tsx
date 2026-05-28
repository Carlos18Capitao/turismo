import { Supplier, supplierTypeConfig } from '@/types/supplier';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Mail, Phone, FileText, CreditCard, MoreHorizontal, Eye, Pencil, Trash2, Power } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SupplierCardProps {
  supplier: Supplier;
  contractsCount: number;
  pendingPayments: number;
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onToggleStatus: (supplier: Supplier) => void;
}

export function SupplierCard({
  supplier,
  contractsCount,
  pendingPayments,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: SupplierCardProps) {
  const typeConfig = supplierTypeConfig[supplier.type];

  return (
    <Card className={`transition-all hover:shadow-md ${!supplier.isActive ? 'opacity-60' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {supplier.name}
              {!supplier.isActive && (
                <Badge variant="outline" className="text-xs">Inativo</Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge className={typeConfig.color}>{typeConfig.label}</Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {supplier.rating.toFixed(1)}
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(supplier)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver Detalhes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(supplier)}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onToggleStatus(supplier)}>
                <Power className="mr-2 h-4 w-4" />
                {supplier.isActive ? 'Desativar' : 'Ativar'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDelete(supplier)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-4 w-4" />
            <a href={`mailto:${supplier.email}`} className="hover:text-primary hover:underline">
              {supplier.email}
            </a>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-4 w-4" />
            <a href={`tel:${supplier.phone}`} className="hover:text-primary hover:underline">
              {supplier.phone}
            </a>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-2 border-t">
          <div className="flex items-center gap-1.5 text-sm">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{contractsCount}</span>
            <span className="text-muted-foreground">contratos</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span className={`font-medium ${pendingPayments > 0 ? 'text-amber-600' : ''}`}>
              {pendingPayments}
            </span>
            <span className="text-muted-foreground">pagamentos</span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          {supplier.address.city}, {supplier.address.country}
        </div>
      </CardContent>
    </Card>
  );
}
