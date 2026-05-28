import { User, Role, Permission, USER_STATUS_LABELS, USER_STATUS_COLORS, PERMISSION_CATEGORY_LABELS } from '@/types/user';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Mail, Phone, Building2, Shield, Calendar, Clock, Edit, Check } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  role?: Role;
  permissions: Permission[];
  onEdit: (user: User) => void;
}

export function UserDetailsDialog({ 
  open, 
  onOpenChange, 
  user, 
  role, 
  permissions,
  onEdit 
}: UserDetailsDialogProps) {
  if (!user) return null;

  const initials = user.name.split(' ').map(n => n[0]).join('').slice(0, 2);
  
  const groupedPermissions = permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Detalhes do Utilizador</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-6 pr-4">
            {/* Header */}
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">{user.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      {role && (
                        <Badge 
                          variant="outline" 
                          style={{ borderColor: role.color, color: role.color }}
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
                  <Button variant="outline" size="sm" onClick={() => onEdit(user)}>
                    <Edit className="h-4 w-4 mr-1" />
                    Editar
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Contact Info */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Informações de Contacto</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{user.phone}</span>
                  </div>
                )}
                {user.department && (
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{user.department}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Activity Info */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Atividade</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Criado em</p>
                    <p className="text-sm">{format(user.createdAt, "dd 'de' MMMM 'de' yyyy", { locale: pt })}</p>
                  </div>
                </div>
                {user.lastLogin && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Último acesso</p>
                      <p className="text-sm">
                        {format(user.lastLogin, "dd MMM yyyy 'às' HH:mm", { locale: pt })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Permissions */}
            {role && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Permissões ({role.name})
                </h3>
                <div className="space-y-3">
                  {Object.entries(groupedPermissions).map(([category, perms]) => (
                    <div key={category} className="bg-muted/30 rounded-lg p-3">
                      <h4 className="text-sm font-medium mb-2">
                        {PERMISSION_CATEGORY_LABELS[category as keyof typeof PERMISSION_CATEGORY_LABELS]}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {perms.map(perm => (
                          <Badge 
                            key={perm.id} 
                            variant="outline"
                            className="text-xs gap-1"
                          >
                            <Check className="h-3 w-3 text-green-500" />
                            {perm.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
