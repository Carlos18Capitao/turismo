import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, FileText, CreditCard, AlertTriangle, TrendingUp, Star } from 'lucide-react';

interface SupplierStatsCardsProps {
  stats: {
    totalSuppliers: number;
    activeSuppliers: number;
    activeContracts: number;
    expiredContracts: number;
    pendingPaymentsCount: number;
    overduePaymentsCount: number;
    totalPendingAmount: number;
    totalOverdueAmount: number;
    averageRating: number;
  };
}

export function SupplierStatsCards({ stats }: SupplierStatsCardsProps) {
  const formatCurrency = (value: number) => {
    return `${value.toLocaleString('pt-AO')} Akz`;
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Fornecedores Ativos</CardTitle>
          <Building2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeSuppliers}</div>
          <p className="text-xs text-muted-foreground">
            de {stats.totalSuppliers} total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Contratos Ativos</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeContracts}</div>
          <p className="text-xs text-muted-foreground">
            {stats.expiredContracts} expirados
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(stats.totalPendingAmount)}</div>
          <p className="text-xs text-muted-foreground">
            {stats.pendingPaymentsCount} pagamentos
          </p>
        </CardContent>
      </Card>

      <Card className={stats.overduePaymentsCount > 0 ? 'border-destructive/50' : ''}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pagamentos em Atraso</CardTitle>
          <AlertTriangle className={`h-4 w-4 ${stats.overduePaymentsCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${stats.overduePaymentsCount > 0 ? 'text-destructive' : ''}`}>
            {formatCurrency(stats.totalOverdueAmount)}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats.overduePaymentsCount} pagamentos
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
