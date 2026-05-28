import { useState, useMemo } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { User, Role, AUDIT_MODULE_LABELS, AuditModule, USER_STATUS_LABELS } from '@/types/user';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { UserStatsCards } from '@/components/users/UserStatsCards';
import { UserCard } from '@/components/users/UserCard';
import { UserFormDialog } from '@/components/users/UserFormDialog';
import { UserDetailsDialog } from '@/components/users/UserDetailsDialog';
import { RolesTable } from '@/components/users/RolesTable';
import { RoleFormDialog } from '@/components/users/RoleFormDialog';
import { AuditLogsTable } from '@/components/users/AuditLogsTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Users, Shield, FileText, Filter } from 'lucide-react';
import { toast } from 'sonner';

export default function UsersPage() {
  const {
    users,
    roles,
    permissions,
    auditLogs,
    addUser,
    updateUser,
    deleteUser,
    changeUserStatus,
    addRole,
    updateRole,
    deleteRole,
    getRoleById,
    getPermissionsByRole,
    getStats,
  } = useUsers();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  
  const [userFormOpen, setUserFormOpen] = useState(false);
  const [roleFormOpen, setRoleFormOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleDeleteDialogOpen, setRoleDeleteDialogOpen] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);

  const stats = getStats();

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const rn = user.roleNames ?? [];
      const clientOnly = rn.length === 1 && rn[0] === "client";
      if (clientOnly) return false;

      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesRole = roleFilter === "all" || user.roleId === roleFilter;
      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchTerm, statusFilter, roleFilter]);

  // Filter audit logs
  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchesSearch = 
        log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;
      return matchesSearch && matchesModule;
    });
  }, [auditLogs, searchTerm, moduleFilter]);

  // Handlers
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserFormOpen(true);
  };

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setDetailsOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDeleteUser = async () => {
    if (userToDelete) {
      try {
        await deleteUser(userToDelete.id);
        toast.success('Utilizador eliminado com sucesso');
      } catch (e: any) {
        toast.error(e?.message || 'Falha ao eliminar utilizador');
      }
    }
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleUserSubmit = async (data: any) => {
    try {
      if (selectedUser) {
        await updateUser(selectedUser.id, data);
        toast.success('Utilizador atualizado com sucesso');
      } else {
        await addUser({
          ...data,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
        });
        toast.success('Utilizador criado com sucesso');
      }
      setSelectedUser(null);
    } catch (e: any) {
      toast.error(e?.message || 'Falha ao guardar utilizador');
    }
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setRoleFormOpen(true);
  };

  const handleDeleteRole = (role: Role) => {
    setRoleToDelete(role);
    setRoleDeleteDialogOpen(true);
  };

  const handleConfirmDeleteRole = () => {
    if (roleToDelete) {
      deleteRole(roleToDelete.id);
      toast.success('Role eliminado com sucesso');
    }
    setRoleDeleteDialogOpen(false);
    setRoleToDelete(null);
  };

  const handleRoleSubmit = (data: any) => {
    if (selectedRole) {
      updateRole(selectedRole.id, data);
      toast.success('Role atualizado com sucesso');
    } else {
      addRole(data);
      toast.success('Role criado com sucesso');
    }
    setSelectedRole(null);
  };

  const handleChangeStatus = async (user: User, status: User['status']) => {
    try {
      await changeUserStatus(user.id, status);
      toast.success(`Estado do utilizador alterado para ${USER_STATUS_LABELS[status]}`);
    } catch (e: any) {
      toast.error(e?.message || 'Falha ao alterar estado');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Gestão de Utilizadores</h1>
                <p className="text-muted-foreground">Gerir contas, roles e permissões do sistema</p>
              </div>
            </div>

            {/* Stats */}
            <UserStatsCards stats={stats} />

            {/* Tabs */}
            <Tabs defaultValue="users" className="space-y-4">
              <TabsList>
                <TabsTrigger value="users" className="gap-2">
                  <Users className="h-4 w-4" />
                  Utilizadores
                </TabsTrigger>
                <TabsTrigger value="roles" className="gap-2">
                  <Shield className="h-4 w-4" />
                  Roles e Permissões
                </TabsTrigger>
                <TabsTrigger value="audit" className="gap-2">
                  <FileText className="h-4 w-4" />
                  Auditoria
                </TabsTrigger>
              </TabsList>

              {/* Users Tab */}
              <TabsContent value="users" className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Pesquisar utilizadores..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[140px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="active">Ativos</SelectItem>
                        <SelectItem value="inactive">Inativos</SelectItem>
                        <SelectItem value="suspended">Suspensos</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-[180px]">
                        <Shield className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os Roles</SelectItem>
                        {roles.map(role => (
                          <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={() => { setSelectedUser(null); setUserFormOpen(true); }}>
                      <Plus className="h-4 w-4 mr-2" />
                      Novo Utilizador
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredUsers.map(user => (
                    <UserCard
                      key={user.id}
                      user={user}
                      role={getRoleById(user.roleId)}
                      onEdit={handleEditUser}
                      onDelete={handleDeleteUser}
                      onChangeStatus={handleChangeStatus}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>

                {filteredUsers.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum utilizador encontrado</p>
                  </div>
                )}
              </TabsContent>

              {/* Roles Tab */}
              <TabsContent value="roles" className="space-y-4">
                <div className="flex justify-end">
                  <Button onClick={() => { setSelectedRole(null); setRoleFormOpen(true); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Role
                  </Button>
                </div>

                <RolesTable
                  roles={roles}
                  users={users}
                  permissions={permissions}
                  onEdit={handleEditRole}
                  onDelete={handleDeleteRole}
                />
              </TabsContent>

              {/* Audit Tab */}
              <TabsContent value="audit" className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Pesquisar logs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={moduleFilter} onValueChange={setModuleFilter}>
                    <SelectTrigger className="w-[180px]">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Módulo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Módulos</SelectItem>
                      {Object.entries(AUDIT_MODULE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <AuditLogsTable logs={filteredLogs} />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      {/* Dialogs */}
      <UserFormDialog
        open={userFormOpen}
        onOpenChange={setUserFormOpen}
        user={selectedUser}
        roles={roles}
        onSubmit={handleUserSubmit}
      />

      <UserDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        user={selectedUser}
        role={selectedUser ? getRoleById(selectedUser.roleId) : undefined}
        permissions={selectedUser ? getPermissionsByRole(selectedUser.roleId) : []}
        onEdit={(user) => {
          setDetailsOpen(false);
          handleEditUser(user);
        }}
      />

      <RoleFormDialog
        open={roleFormOpen}
        onOpenChange={setRoleFormOpen}
        role={selectedRole}
        permissions={permissions}
        onSubmit={handleRoleSubmit}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Utilizador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que deseja eliminar o utilizador "{userToDelete?.name}"? 
              Esta ação não pode ser revertida.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteUser} className="bg-destructive text-destructive-foreground">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={roleDeleteDialogOpen} onOpenChange={setRoleDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Role</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que deseja eliminar o role "{roleToDelete?.name}"? 
              Esta ação não pode ser revertida.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteRole} className="bg-destructive text-destructive-foreground">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
