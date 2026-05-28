import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Receipt, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Transaction, transactionCategoryConfig } from '@/types/financial';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { TransactionDetailsDialog } from './TransactionDetailsDialog';

interface TransactionsTableProps {
  transactions: Transaction[];
}

export const TransactionsTable = ({ transactions }: TransactionsTableProps) => {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="w-5 h-5" />
          Movimentos Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.slice(0, 10).map((transaction) => {
              const categoryConfig = transactionCategoryConfig[transaction.category];
              const isIncome = transaction.type === 'income';
              
              return (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <div className={`p-1.5 rounded-full inline-flex ${isIncome ? 'bg-green-100' : 'bg-red-100'}`}>
                      {isIncome ? (
                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      {transaction.reference && (
                        <p className="text-xs text-muted-foreground">{transaction.reference}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={categoryConfig.color} variant="secondary">
                      {categoryConfig.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(transaction.date), 'dd MMM yyyy', { locale: pt })}
                  </TableCell>
                  <TableCell className={`text-right font-medium ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                    {isIncome ? '+' : '-'}{transaction.amount.toLocaleString('pt-AO')} Akz
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedTransaction(transaction); setDetailsOpen(true); }}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <TransactionDetailsDialog
      transaction={selectedTransaction}
      open={detailsOpen}
      onOpenChange={setDetailsOpen}
    />
    </>
  );
};
