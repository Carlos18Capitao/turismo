import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trophy, Package, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';

interface TopProductsTableProps {
  data: { name: string; sales?: number; bookings?: number; revenue: number }[];
  title: string;
}

export const TopProductsTable = ({ data, title }: TopProductsTableProps) => {
  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">🥇 1º</Badge>;
      case 1:
        return <Badge className="bg-gray-400 hover:bg-gray-500">🥈 2º</Badge>;
      case 2:
        return <Badge className="bg-amber-600 hover:bg-amber-700">🥉 3º</Badge>;
      default:
        return <Badge variant="outline">{index + 1}º</Badge>;
    }
  };

  return (
    <Card className="border border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-warning" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Rank</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead className="text-right">Vendas/Reservas</TableHead>
              <TableHead className="text-right">Receita</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item, index) => (
              <TableRow key={item.name} className="hover:bg-muted/50">
                <TableCell>{getRankBadge(index)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{item.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <TrendingUp className="w-4 h-4 text-success" />
                    <span>{item.sales || item.bookings}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-semibold text-primary">
                  {formatCurrency(item.revenue)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
