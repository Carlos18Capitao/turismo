import { useState } from 'react';
import { Users, CheckCircle, Banknote, MoreHorizontal, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Commission, commissionStatusConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { CommissionDetailsDialog } from './CommissionDetailsDialog';

interface CommissionsTableProps {
  commissions: Commission[];
  onApprove: (commissionId: string) => void;
  onPay: (commissionId: string) => void;
}

export const CommissionsTable = ({ commissions, onApprove, onPay }: CommissionsTableProps) => {
  const [selectedCommission, setSelectedCommission] = useState<Commission | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const agentTypeLabels = {
    internal: 'Interno',
    external: 'Externo',
    partner: 'Parceiro',
  };

  return (
    <>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Comissões
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Agente</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Reserva</TableHead>
              <TableHead className="text-right">Valor Reserva</TableHead>
              <TableHead className="text-center">Taxa</TableHead>
              <TableHead className="text-right">Comissão</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {commissions.map((commission) => {
              const statusConfig = commissionStatusConfig[commission.status];
              return (
                <TableRow key={commission.id}>
                  <TableCell className="font-medium">{commission.agentName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{agentTypeLabels[commission.agentType]}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {commission.bookingId}
                  </TableCell>
                  <TableCell className="text-right">
                    {commission.bookingValue.toLocaleString('pt-AO')} Akz
                  </TableCell>
                  <TableCell className="text-center">{commission.commissionRate}%</TableCell>
                  <TableCell className="text-right font-medium">
                    {commission.commissionAmount.toLocaleString('pt-AO')} Akz
                  </TableCell>
                  <TableCell>
                    <Badge className={statusConfig.color} variant="secondary">
                      {statusConfig.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSelectedCommission(commission); setDetailsOpen(true); }}>
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Detalhes
                        </DropdownMenuItem>
                        {commission.status === 'pending' && (
                          <DropdownMenuItem onClick={() => onApprove(commission.id)}>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Aprovar
                          </DropdownMenuItem>
                        )}
                        {commission.status === 'approved' && (
                          <DropdownMenuItem onClick={() => onPay(commission.id)}>
                            <Banknote className="w-4 h-4 mr-2" />
                            Pagar
                          </DropdownMenuItem>
                        )}
                        {commission.status === 'paid' && commission.paidDate && (
                          <DropdownMenuItem disabled>
                            Pago em {format(new Date(commission.paidDate), 'dd/MM/yyyy', { locale: pt })}
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <CommissionDetailsDialog
      commission={selectedCommission}
      open={detailsOpen}
      onOpenChange={setDetailsOpen}
    />
    </>
  );
};
