import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Transaction, transactionCategoryConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { Receipt, ArrowUpRight, ArrowDownRight, Calendar, Hash, FileText } from 'lucide-react';

interface TransactionDetailsDialogProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TransactionDetailsDialog = ({ transaction, open, onOpenChange }: TransactionDetailsDialogProps) => {
  if (!transaction) return null;
  const categoryConfig = transactionCategoryConfig[transaction.category];
  const isIncome = transaction.type === 'income';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Detalhes do Movimento
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-full ${isIncome ? 'bg-green-100' : 'bg-red-100'}`}>
                {isIncome ? <ArrowUpRight className="w-4 h-4 text-green-600" /> : <ArrowDownRight className="w-4 h-4 text-red-600" />}
              </div>
              <span className="font-semibold">{isIncome ? 'Receita' : 'Despesa'}</span>
            </div>
            <Badge className={categoryConfig.color} variant="secondary">{categoryConfig.label}</Badge>
          </div>

          <Separator />

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Descrição</p>
              <p className="font-medium">{transaction.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted-foreground">Data</p>
                <p className="font-medium flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(transaction.date), 'dd MMM yyyy', { locale: pt })}
                </p>
              </div>
              {transaction.reference && (
                <div>
                  <p className="text-muted-foreground">Referência</p>
                  <p className="font-medium flex items-center gap-1">
                    <Hash className="w-3 h-3" />{transaction.reference}
                  </p>
                </div>
              )}
              {transaction.bookingId && (
                <div>
                  <p className="text-muted-foreground">Reserva</p>
                  <p className="font-medium flex items-center gap-1">
                    <FileText className="w-3 h-3" />{transaction.bookingId}
                  </p>
                </div>
              )}
            </div>
            {transaction.notes && (
              <div>
                <p className="text-muted-foreground">Notas</p>
                <p>{transaction.notes}</p>
              </div>
            )}
          </div>

          <Separator />

          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Valor</span>
              <span className={`text-xl font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                {isIncome ? '+' : '-'}{transaction.amount.toLocaleString('pt-AO')} Akz
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
