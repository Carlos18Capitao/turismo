import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { CURRENCY_SYMBOL } from '@/lib/currency';

interface CategoryPieChartProps {
  title: string;
  data: { category?: string; segment?: string; channel?: string; amount?: number; count?: number; reach?: number }[];
  valueKey: 'amount' | 'count' | 'reach';
  labelKey: 'category' | 'segment' | 'channel';
  isCurrency?: boolean;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(var(--destructive))',
  'hsl(217, 91%, 60%)',
  'hsl(280, 87%, 50%)',
];

export const CategoryPieChart = ({ title, data, valueKey, labelKey, isCurrency = false }: CategoryPieChartProps) => {
  const chartData = data.map((item, index) => ({
    ...item,
    name: item[labelKey],
    value: item[valueKey],
    fill: COLORS[index % COLORS.length],
  }));

  const chartConfig = chartData.reduce((acc, item, index) => {
    acc[item.name as string] = {
      label: item.name,
      color: COLORS[index % COLORS.length],
    };
    return acc;
  }, {} as Record<string, { label: string; color: string }>);

  return (
    <Card className="border border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieChartIcon className="w-5 h-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) =>
                    isCurrency
                      ? `${Number(value).toLocaleString('pt-AO')} ${CURRENCY_SYMBOL}`
                      : Number(value).toLocaleString('pt-AO')
                  }
                />
              }
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              dataKey="value"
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
