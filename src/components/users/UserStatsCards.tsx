import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, UserX, Shield, Clock, FileText } from 'lucide-react';

interface UserStatsCardsProps {
  stats: {
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    suspendedUsers: number;
    totalRoles: number;
    recentLogins: number;
    totalAuditLogs: number;
  };
}

export function UserStatsCards({ stats }: UserStatsCardsProps) {
  const cards = [
    {
      title: 'Total Utilizadores',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Utilizadores Ativos',
      value: stats.activeUsers,
      icon: UserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Inativos/Suspensos',
      value: stats.inactiveUsers + stats.suspendedUsers,
      icon: UserX,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
    {
      title: 'Roles Definidos',
      value: stats.totalRoles,
      icon: Shield,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Logins (24h)',
      value: stats.recentLogins,
      icon: Clock,
      color: 'text-teal-600',
      bgColor: 'bg-teal-100',
    },
    {
      title: 'Logs de Auditoria',
      value: stats.totalAuditLogs,
      icon: FileText,
      color: 'text-slate-600',
      bgColor: 'bg-slate-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
