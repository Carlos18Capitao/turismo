import { User, ShieldCheck, Briefcase } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/user';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const ROLE_CONFIG: Record<UserRole, { 
  label: string; 
  icon: React.ReactNode; 
  color: string;
  description: string;
}> = {
  admin: {
    label: 'Administrador',
    icon: <ShieldCheck className="w-4 h-4" />,
    color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    description: 'Acesso total ao sistema',
  },
  agent: {
    label: 'Agente',
    icon: <Briefcase className="w-4 h-4" />,
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    description: 'Gestão de reservas e clientes',
  },
  client: {
    label: 'Cliente',
    icon: <User className="w-4 h-4" />,
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    description: 'Acesso às suas reservas',
  },
};

interface RoleSwitcherProps {
  compact?: boolean;
}

export function RoleSwitcher({ compact = false }: RoleSwitcherProps) {
  const { currentRole, setCurrentRole, getRoleName } = useAuth();
  const config = ROLE_CONFIG[currentRole];

  if (compact) {
    return (
      <Select value={currentRole} onValueChange={(value) => setCurrentRole(value as UserRole)}>
        <SelectTrigger className="w-[180px] h-9">
          <SelectValue>
            <div className="flex items-center gap-2">
              {config.icon}
              <span>{config.label}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(ROLE_CONFIG) as UserRole[]).map((role) => (
            <SelectItem key={role} value={role}>
              <div className="flex items-center gap-2">
                {ROLE_CONFIG[role].icon}
                <span>{ROLE_CONFIG[role].label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">Perfil:</span>
      <Select value={currentRole} onValueChange={(value) => setCurrentRole(value as UserRole)}>
        <SelectTrigger className="w-[200px]">
          <SelectValue>
            <div className="flex items-center gap-2">
              <Badge className={cn("flex items-center gap-1", config.color)}>
                {config.icon}
                <span>{config.label}</span>
              </Badge>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(ROLE_CONFIG) as UserRole[]).map((role) => (
            <SelectItem key={role} value={role}>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  {ROLE_CONFIG[role].icon}
                  <span className="font-medium">{ROLE_CONFIG[role].label}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {ROLE_CONFIG[role].description}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
