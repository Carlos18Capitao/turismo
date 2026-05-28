import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Commission, commissionStatusConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { Users, Calendar, Percent, Banknote, FileText } from 'lucide-react';

interface CommissionDetailsDialogProps {
  commission: Commission | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const agentTypeLabels = {
  internal: 'Interno',
  external: 'Externo',
  partner: 'Parceiro',
};

export const CommissionDetailsDialog = ({ commission, open, onOpenChange }: CommissionDetailsDialogProps) => {
  if (!commission) return null;
  const statusConfig = commissionStatusConfig[commission.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Detalhes da Comissão
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-lg">{commission.agentName}</span>
            <Badge className={statusConfig.color} variant="secondary">{statusConfig.label}</Badge>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Tipo de Agente</p>
              <p className="font-medium">{agentTypeLabels[commission.agentType]}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Reserva</p>
              <p className="font-medium flex items-center gap-1">
                <FileText className="w-3 h-3" />{commission.bookingId}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Data de Criação</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(commission.createdDate), 'dd MMM yyyy', { locale: pt })}
              </p>
            </div>
            {commission.paidDate && (
              <div>
                <p className="text-muted-foreground">Data de Pagamento</p>
                <p className="font-medium">{format(new Date(commission.paidDate), 'dd MMM yyyy', { locale: pt })}</p>
              </div>
            )}
          </div>

          <Separator />

          <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><Banknote className="w-3 h-3" />Valor da Reserva</span>
              <span>{commission.bookingValue.toLocaleString('pt-AO')} Akz</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><Percent className="w-3 h-3" />Taxa de Comissão</span>
              <span>{commission.commissionRate}%</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-base">
              <span>Comissão</span>
              <span>{commission.commissionAmount.toLocaleString('pt-AO')} Akz</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
