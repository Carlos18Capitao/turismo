import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Megaphone } from 'lucide-react';
import { CampaignReport } from '@/types/report';

interface CampaignPerformanceChartProps {
  data: CampaignReport['campaignPerformance'];
}

const chartConfig = {
  reach: {
    label: 'Alcance',
    color: 'hsl(var(--primary))',
  },
  conversions: {
    label: 'Conversões',
    color: 'hsl(var(--success))',
  },
};

export const CampaignPerformanceChart = ({ data }: CampaignPerformanceChartProps) => {
  return (
    <Card className="border border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-primary" />
          Desempenho de Campanhas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="name" 
              className="text-xs"
              angle={-15}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              yAxisId="left"
              className="text-xs"
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right"
              className="text-xs"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => Number(value).toLocaleString('pt-PT')}
                />
              }
            />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey="reach"
              name="Alcance"
              fill={chartConfig.reach.color}
              radius={[4, 4, 0, 0]}
            />
            <Bar
              yAxisId="right"
              dataKey="conversions"
              name="Conversões"
              fill={chartConfig.conversions.color}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
