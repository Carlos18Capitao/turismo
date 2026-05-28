import { User, Role, USER_STATUS_LABELS, USER_STATUS_COLORS } from '@/types/user';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Mail, Phone, Building2, Shield, Edit, Trash2, UserCheck, UserX, Ban } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

interface UserCardProps {
  user: User;
  role?: Role;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onChangeStatus: (user: User, status: User['status']) => void;
  onViewDetails: (user: User) => void;
}

export function UserCard({ user, role, onEdit, onDelete, onChangeStatus, onViewDetails }: UserCardProps) {
  const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2);

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewDetails(user)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-foreground">{user.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                {role && (
                  <Badge 
                    variant="outline" 
                    style={{ borderColor: role.color, color: role.color }}
                    className="text-xs"
                  >
                    <Shield className="h-3 w-3 mr-1" />
                    {role.name}
                  </Badge>
                )}
                <Badge className={USER_STATUS_COLORS[user.status]}>
                  {USER_STATUS_LABELS[user.status]}
                </Badge>
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(user); }}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {user.status !== 'active' && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onChangeStatus(user, 'active'); }}>
                  <UserCheck className="h-4 w-4 mr-2" />
                  Ativar
                </DropdownMenuItem>
              )}
              {user.status !== 'inactive' && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onChangeStatus(user, 'inactive'); }}>
                  <UserX className="h-4 w-4 mr-2" />
                  Desativar
                </DropdownMenuItem>
              )}
              {user.status !== 'suspended' && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onChangeStatus(user, 'suspended'); }}>
                  <Ban className="h-4 w-4 mr-2" />
                  Suspender
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={(e) => { e.stopPropagation(); onDelete(user); }}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <span>{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>{user.phone}</span>
            </div>
          )}
          {user.department && (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span>{user.department}</span>
            </div>
          )}
        </div>

        {user.lastLogin && (
          <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
            Último acesso: {format(user.lastLogin, "dd MMM yyyy 'às' HH:mm", { locale: pt })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
