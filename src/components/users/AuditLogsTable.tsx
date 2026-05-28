import { AuditLog, AUDIT_ACTION_LABELS, AUDIT_MODULE_LABELS } from '@/types/user';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { 
  LogIn, 
  LogOut, 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  Download, 
  CheckCircle, 
  XCircle,
  CreditCard,
  Info
} from 'lucide-react';

const ACTION_ICONS: Record<AuditLog['action'], React.ReactNode> = {
  login: <LogIn className="h-4 w-4" />,
  logout: <LogOut className="h-4 w-4" />,
  create: <Plus className="h-4 w-4" />,
  update: <Pencil className="h-4 w-4" />,
  delete: <Trash2 className="h-4 w-4" />,
  view: <Eye className="h-4 w-4" />,
  export: <Download className="h-4 w-4" />,
  approve: <CheckCircle className="h-4 w-4" />,
  reject: <XCircle className="h-4 w-4" />,
  payment: <CreditCard className="h-4 w-4" />,
};

const ACTION_COLORS: Record<AuditLog['action'], string> = {
  login: 'bg-green-100 text-green-800',
  logout: 'bg-gray-100 text-gray-800',
  create: 'bg-blue-100 text-blue-800',
  update: 'bg-amber-100 text-amber-800',
  delete: 'bg-red-100 text-red-800',
  view: 'bg-slate-100 text-slate-800',
  export: 'bg-purple-100 text-purple-800',
  approve: 'bg-emerald-100 text-emerald-800',
  reject: 'bg-rose-100 text-rose-800',
  payment: 'bg-teal-100 text-teal-800',
};

interface AuditLogsTableProps {
  logs: AuditLog[];
}

export function AuditLogsTable({ logs }: AuditLogsTableProps) {
  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data/Hora</TableHead>
            <TableHead>Utilizador</TableHead>
            <TableHead>Ação</TableHead>
            <TableHead>Módulo</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>IP</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => {
            const initials = log.userName.split(' ').map(n => n[0]).join('').slice(0, 2);
            
            return (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap">
                  <div>
                    <p className="text-sm font-medium">
                      {format(log.timestamp, "dd MMM yyyy", { locale: pt })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(log.timestamp, "HH:mm:ss")}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{log.userName}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={`gap-1 ${ACTION_COLORS[log.action]}`}>
                    {ACTION_ICONS[log.action]}
                    {AUDIT_ACTION_LABELS[log.action]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {AUDIT_MODULE_LABELS[log.module]}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[300px]">
                  <p className="text-sm truncate">{log.description}</p>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground font-mono">
                  {log.ipAddress}
                </TableCell>
                <TableCell>
                  {log.details && (
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-pointer" />
                      </TooltipTrigger>
                      <TooltipContent side="left" className="max-w-xs">
                        <pre className="text-xs whitespace-pre-wrap">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
