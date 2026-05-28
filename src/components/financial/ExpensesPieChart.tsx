import { PieChart as PieChartIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { transactionCategoryConfig, TransactionCategory } from '@/types/financial';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface ExpensesPieChartProps {
  data: { category: string; amount: number }[];
}

const COLORS = ['#3b82f6', '#f97316', '#ef4444', '#8b5cf6', '#14b8a6', '#6b7280'];

export const ExpensesPieChart = ({ data }: ExpensesPieChartProps) => {
  const chartData = data.map((item, index) => ({
    ...item,
    name: transactionCategoryConfig[item.category as TransactionCategory]?.label || item.category,
    fill: COLORS[index % COLORS.length],
  }));

  const chartConfig = chartData.reduce((acc, item, index) => {
    acc[item.category] = {
      label: item.name,
      color: COLORS[index % COLORS.length],
    };
    return acc;
  }, {} as Record<string, { label: string; color: string }>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieChartIcon className="w-5 h-5" />
          Despesas por Categoria
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <PieChart>
            <ChartTooltip 
              content={
                <ChartTooltipContent 
                  formatter={(value) => `${Number(value).toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`}
                />
              } 
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              dataKey="amount"
              nameKey="name"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
