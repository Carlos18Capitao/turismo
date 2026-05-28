import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Invoice, invoiceStatusConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { FileText, Calendar, User, Hash } from 'lucide-react';

interface InvoiceDetailsDialogProps {
  invoice: Invoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const InvoiceDetailsDialog = ({ invoice, open, onOpenChange }: InvoiceDetailsDialogProps) => {
  if (!invoice) return null;
  const statusConfig = invoiceStatusConfig[invoice.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Detalhes da Fatura
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold text-lg">{invoice.number}</span>
            </div>
            <Badge className={statusConfig.color} variant="secondary">{statusConfig.label}</Badge>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Cliente</p>
              <p className="font-medium flex items-center gap-1"><User className="w-3 h-3" />{invoice.customerName}</p>
            </div>
            {invoice.bookingId && (
              <div>
                <p className="text-muted-foreground">Reserva</p>
                <p className="font-medium">{invoice.bookingId}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground">Data de Emissão</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(invoice.issueDate), 'dd MMM yyyy', { locale: pt })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Data de Vencimento</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(invoice.dueDate), 'dd MMM yyyy', { locale: pt })}
              </p>
            </div>
            {invoice.paidDate && (
              <div>
                <p className="text-muted-foreground">Data de Pagamento</p>
                <p className="font-medium">{format(new Date(invoice.paidDate), 'dd MMM yyyy', { locale: pt })}</p>
              </div>
            )}
          </div>

          <Separator />

          <div>
            <p className="font-semibold mb-2">Itens</p>
            <div className="space-y-2">
              {invoice.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                  <div>
                    <span>{item.description}</span>
                    <span className="text-muted-foreground ml-2">x{item.quantity}</span>
                  </div>
                  <span className="font-medium">{item.total.toLocaleString('pt-AO')} Akz</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{invoice.subtotal.toLocaleString('pt-AO')} Akz</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">IVA (14%)</span>
              <span>{invoice.tax.toLocaleString('pt-AO')} Akz</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              <span>{invoice.total.toLocaleString('pt-AO')} Akz</span>
            </div>
          </div>

          {invoice.notes && (
            <div>
              <p className="text-muted-foreground text-sm">Notas</p>
              <p className="text-sm">{invoice.notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
