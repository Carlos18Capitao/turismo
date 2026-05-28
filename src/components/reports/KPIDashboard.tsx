import { Card, CardContent } from '@/components/ui/card';
import { KPIData } from '@/types/report';
import { TrendingUp, TrendingDown, Minus, DollarSign, Users, Percent, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface KPIDashboardProps {
  kpis: KPIData[];
}

export const KPIDashboard = ({ kpis }: KPIDashboardProps) => {
  const formatValue = (kpi: KPIData) => {
    switch (kpi.unit) {
      case 'currency':
        return `${kpi.value.toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`;
      case 'percentage':
        return `${kpi.value}%`;
      default:
        return kpi.value.toLocaleString('pt-PT');
    }
  };

  const getIcon = (unit: KPIData['unit']) => {
    switch (unit) {
      case 'currency':
        return DollarSign;
      case 'percentage':
        return Percent;
      default:
        return Hash;
    }
  };

  const getTrendIcon = (trend: KPIData['trend']) => {
    switch (trend) {
      case 'up':
        return TrendingUp;
      case 'down':
        return TrendingDown;
      default:
        return Minus;
    }
  };

  const getTrendColor = (trend: KPIData['trend']) => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {kpis.map((kpi) => {
        const Icon = getIcon(kpi.unit);
        const TrendIcon = getTrendIcon(kpi.trend);
        const trendColor = getTrendColor(kpi.trend);

        return (
          <Card 
            key={kpi.id} 
            className="bg-card hover:shadow-elevated transition-shadow duration-300 border border-border/50"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {kpi.title}
                </span>
                <div className="p-1.5 rounded-lg bg-primary/10">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
              </div>
              
              <div className="space-y-1">
                <p className="text-2xl font-display font-bold text-foreground">
                  {formatValue(kpi)}
                </p>
                
                <div className={cn("flex items-center gap-1 text-sm", trendColor)}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="font-medium">
                    {kpi.trend === 'up' ? '+' : kpi.trend === 'down' ? '-' : ''}
                    {Math.abs(kpi.changePercentage)}%
                  </span>
                  <span className="text-muted-foreground text-xs">vs. período anterior</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
