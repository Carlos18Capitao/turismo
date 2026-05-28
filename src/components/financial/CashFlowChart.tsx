import { TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { CashFlowEntry } from '@/types/financial';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface CashFlowChartProps {
  data: CashFlowEntry[];
}

const chartConfig = {
  income: {
    label: 'Receitas',
    color: 'hsl(142, 76%, 36%)',
  },
  expenses: {
    label: 'Despesas',
    color: 'hsl(0, 84%, 60%)',
  },
  net: {
    label: 'Lucro',
    color: 'hsl(221, 83%, 53%)',
  },
};

export const CashFlowChart = ({ data }: CashFlowChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Fluxo de Caixa (Últimos 6 Meses)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="month" className="text-xs" />
            <YAxis 
              className="text-xs"
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K ${CURRENCY_SYMBOL}`}
            />
            <ChartTooltip 
              content={
                <ChartTooltipContent 
                  formatter={(value) => `${Number(value).toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`}
                />
              } 
            />
            <Legend />
            <Bar dataKey="income" name="Receitas" fill={chartConfig.income.color} radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" name="Despesas" fill={chartConfig.expenses.color} radius={[4, 4, 0, 0]} />
            <Bar dataKey="net" name="Lucro" fill={chartConfig.net.color} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
