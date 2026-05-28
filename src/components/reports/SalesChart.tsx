import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { SalesReport } from '@/types/report';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface SalesChartProps {
  data: SalesReport['salesByMonth'];
}

const chartConfig = {
  sales: {
    label: 'Vendas',
    color: 'hsl(var(--primary))',
  },
  bookings: {
    label: 'Reservas',
    color: 'hsl(var(--accent))',
  },
};

export const SalesChart = ({ data }: SalesChartProps) => {
  return (
    <Card className="border border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Evolução de Vendas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="month" className="text-xs" />
            <YAxis 
              yAxisId="left"
              className="text-xs"
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K ${CURRENCY_SYMBOL}`}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              className="text-xs"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent 
                  formatter={(value, name) => 
                    name === 'sales' 
                      ? `${Number(value).toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`
                      : value
                  }
                />
              }
            />
            <Legend />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="sales"
              name={`Vendas (${CURRENCY_SYMBOL})`}
              stroke="hsl(var(--primary))"
              fill="url(#salesGradient)"
              strokeWidth={2}
            />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="bookings"
              name="Reservas"
              stroke="hsl(var(--accent))"
              fill="url(#bookingsGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
