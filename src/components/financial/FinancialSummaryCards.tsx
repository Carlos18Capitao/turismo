import { DollarSign, TrendingUp, TrendingDown, FileText, AlertCircle, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { FinancialSummary } from '@/types/financial';

interface FinancialSummaryCardsProps {
  summary: FinancialSummary;
}

export const FinancialSummaryCards = ({ summary }: FinancialSummaryCardsProps) => {
  const formatCurrency = (value: number) => `${value.toLocaleString('pt-AO')} Akz`;
  
  const cards = [
    {
      title: 'Receita Total',
      value: formatCurrency(summary.totalRevenue),
      icon: TrendingUp,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
    },
    {
      title: 'Despesas',
      value: formatCurrency(summary.totalExpenses),
      icon: TrendingDown,
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
    },
    {
      title: 'Lucro Líquido',
      value: formatCurrency(summary.netProfit),
      icon: DollarSign,
      iconBg: summary.netProfit >= 0 ? 'bg-primary/10' : 'bg-red-100',
      iconColor: summary.netProfit >= 0 ? 'text-primary' : 'text-red-600',
    },
    {
      title: 'Faturas Pendentes',
      value: summary.pendingInvoices.toString(),
      subtitle: `${summary.overdueInvoices} vencidas`,
      icon: FileText,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      alert: summary.overdueInvoices > 0,
    },
    {
      title: 'Comissões Pendentes',
      value: formatCurrency(summary.pendingCommissions),
      icon: Users,
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
                {card.subtitle && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    {card.alert && <AlertCircle className="w-3 h-3 text-red-500" />}
                    {card.subtitle}
                  </p>
                )}
              </div>
              <div className={`p-2 rounded-lg ${card.iconBg}`}>
                <card.icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
