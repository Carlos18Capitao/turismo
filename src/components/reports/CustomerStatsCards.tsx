import { Card, CardContent } from '@/components/ui/card';
import { Users, UserPlus, UserCheck, Star } from 'lucide-react';
import { CustomerReport } from '@/types/report';

interface CustomerStatsCardsProps {
  data: CustomerReport;
}

export const CustomerStatsCards = ({ data }: CustomerStatsCardsProps) => {
  const stats = [
    {
      title: 'Total Clientes',
      value: data.totalCustomers.toLocaleString('pt-PT'),
      icon: Users,
      color: 'bg-primary/10 text-primary',
    },
    {
      title: 'Novos Clientes',
      value: data.newCustomers.toLocaleString('pt-PT'),
      icon: UserPlus,
      color: 'bg-success/10 text-success',
    },
    {
      title: 'Clientes Retornantes',
      value: data.returningCustomers.toLocaleString('pt-PT'),
      icon: UserCheck,
      color: 'bg-accent/10 text-accent',
    },
    {
      title: 'Satisfação',
      value: `${data.satisfactionScore}/5`,
      icon: Star,
      color: 'bg-warning/10 text-warning',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="border border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat.title}</p>
                <p className="text-xl font-bold">{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
