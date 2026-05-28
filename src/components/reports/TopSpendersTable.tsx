import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Crown, User } from 'lucide-react';
import { CustomerReport } from '@/types/report';
import { formatCurrency } from '@/lib/currency';

interface TopSpendersTableProps {
  data: CustomerReport['topSpenders'];
}

export const TopSpendersTable = ({ data }: TopSpendersTableProps) => {
  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return <Badge className="bg-yellow-500 hover:bg-yellow-600"><Crown className="w-3 h-3 mr-1" />VIP</Badge>;
      case 1:
        return <Badge className="bg-gray-400 hover:bg-gray-500">Platina</Badge>;
      case 2:
        return <Badge className="bg-amber-600 hover:bg-amber-700">Ouro</Badge>;
      default:
        return <Badge variant="outline">Top {index + 1}</Badge>;
    }
  };

  return (
    <Card className="border border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-warning" />
          Top Clientes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Status</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-center">Reservas</TableHead>
              <TableHead className="text-right">Total Gasto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((customer, index) => (
              <TableRow key={customer.name} className="hover:bg-muted/50">
                <TableCell>{getRankBadge(index)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium">{customer.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary">{customer.bookings}</Badge>
                </TableCell>
                <TableCell className="text-right font-semibold text-primary">
                  {formatCurrency(customer.totalSpent)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
