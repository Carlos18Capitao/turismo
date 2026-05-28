import { useState, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Supplier, SupplierType, supplierTypeConfig } from '@/types/supplier';
import { SupplierCard } from '@/components/suppliers/SupplierCard';
import { SupplierDetailsDialog } from '@/components/suppliers/SupplierDetailsDialog';
import { SupplierFormDialog } from '@/components/suppliers/SupplierFormDialog';
import { ContractFormDialog } from '@/components/suppliers/ContractFormDialog';
import { PaymentFormDialog } from '@/components/suppliers/PaymentFormDialog';
import { SupplierStatsCards } from '@/components/suppliers/SupplierStatsCards';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Plus, 
  Building2,
  FileText,
  CreditCard,
  Filter,
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { contractStatusConfig, paymentStatusConfig } from '@/types/supplier';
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

export default function Suppliers() {
  const { toast } = useToast();
  const {
    suppliers,
    contracts,
    payments,
    stats,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    toggleSupplierStatus,
    addContract,
    addPayment,
    markPaymentAsPaid,
    getContractsBySupplier,
    getPaymentsBySupplier,
  } = useSuppliers();

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Dialog state
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedSupplierForAction, setSelectedSupplierForAction] = useState<string>('');

  // Filtered suppliers
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(supplier => {
      const matchesSearch = supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.taxId.includes(searchTerm);
      
      const matchesType = typeFilter === 'all' || supplier.type === typeFilter;
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'active' && supplier.isActive) ||
        (statusFilter === 'inactive' && !supplier.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [suppliers, searchTerm, typeFilter, statusFilter]);

  // Handlers
  const handleViewSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDetailsDialogOpen(true);
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormDialogOpen(true);
  };

  const handleDeleteClick = (supplier: Supplier) => {
    setSupplierToDelete(supplier);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (supplierToDelete) {
      try {
        await deleteSupplier(supplierToDelete.id);
        toast({
          title: 'Fornecedor eliminado',
          description: `${supplierToDelete.name} foi eliminado com sucesso.`,
        });
        setDeleteDialogOpen(false);
        setSupplierToDelete(null);
      } catch (e: any) {
        toast({
          title: 'Erro ao eliminar fornecedor',
          description: e?.message ?? 'Não foi possível eliminar o fornecedor.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleToggleStatus = async (supplier: Supplier) => {
    try {
      await toggleSupplierStatus(supplier.id);
      toast({
        title: supplier.isActive ? 'Fornecedor desativado' : 'Fornecedor ativado',
        description: `${supplier.name} foi ${supplier.isActive ? 'desativado' : 'ativado'}.`,
      });
    } catch (e: any) {
      toast({
        title: 'Erro ao atualizar estado',
        description: e?.message ?? 'Não foi possível atualizar o estado do fornecedor.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveSupplier = async (data: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, data);
        toast({
          title: 'Fornecedor atualizado',
          description: 'As alterações foram guardadas com sucesso.',
        });
      } else {
        await addSupplier(data);
        toast({
          title: 'Fornecedor criado',
          description: `${data.name} foi adicionado com sucesso.`,
        });
      }
      setEditingSupplier(null);
    } catch (e: any) {
      toast({
        title: 'Erro ao guardar fornecedor',
        description: e?.message ?? 'Não foi possível guardar o fornecedor.',
        variant: 'destructive',
      });
    }
  };

  const handleNewContract = (supplierId: string) => {
    setSelectedSupplierForAction(supplierId);
    setContractDialogOpen(true);
  };

  const handleNewPayment = (supplierId: string) => {
    setSelectedSupplierForAction(supplierId);
    setPaymentDialogOpen(true);
  };

  const handleMarkPaymentPaid = (paymentId: string) => {
    markPaymentAsPaid(paymentId, 'bank_transfer');
    toast({
      title: 'Pagamento marcado como pago',
      description: 'O estado do pagamento foi atualizado.',
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);
  };

  return (
    <div className="h-screen overflow-hidden bg-background flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Gestão de Fornecedores</h1>
                <p className="text-muted-foreground">
                  Gerencie fornecedores, contratos e pagamentos
                </p>
              </div>
              <Button onClick={() => { setEditingSupplier(null); setFormDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Novo Fornecedor
              </Button>
            </div>

            {/* Stats Cards */}
            <SupplierStatsCards stats={stats} />

            {/* Tabs */}
            <Tabs defaultValue="suppliers" className="space-y-4">
              <TabsList>
                <TabsTrigger value="suppliers" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Fornecedores
                </TabsTrigger>
                <TabsTrigger value="contracts" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Contratos
                </TabsTrigger>
                <TabsTrigger value="payments" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Pagamentos
                </TabsTrigger>
              </TabsList>

              {/* Suppliers Tab */}
              <TabsContent value="suppliers" className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Pesquisar fornecedores..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[180px]">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Tipos</SelectItem>
                      {Object.entries(supplierTypeConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="active">Ativos</SelectItem>
                      <SelectItem value="inactive">Inativos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Suppliers Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredSuppliers.map(supplier => (
                    <SupplierCard
                      key={supplier.id}
                      supplier={supplier}
                      contractsCount={getContractsBySupplier(supplier.id).length}
                      pendingPayments={getPaymentsBySupplier(supplier.id).filter(p => 
                        p.status === 'pending' || p.status === 'scheduled' || p.status === 'overdue'
                      ).length}
                      onView={handleViewSupplier}
                      onEdit={handleEditSupplier}
                      onDelete={handleDeleteClick}
                      onToggleStatus={handleToggleStatus}
                    />
                  ))}
                </div>

                {filteredSuppliers.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    Nenhum fornecedor encontrado
                  </div>
                )}
              </TabsContent>

              {/* Contracts Tab */}
              <TabsContent value="contracts" className="space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Contratos</CardTitle>
                    <Select onValueChange={(value) => handleNewContract(value)}>
                      <SelectTrigger className="w-[200px]">
                        <Plus className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Novo Contrato" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.filter(s => s.isActive).map(supplier => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fornecedor</TableHead>
                          <TableHead>Título</TableHead>
                          <TableHead>Período</TableHead>
                          <TableHead>Comissão</TableHead>
                          <TableHead>Estado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contracts.map(contract => {
                          const supplier = suppliers.find(s => s.id === contract.supplierId);
                          const statusConfig = contractStatusConfig[contract.status];
                          return (
                            <TableRow key={contract.id}>
                              <TableCell className="font-medium">{supplier?.name}</TableCell>
                              <TableCell>{contract.title}</TableCell>
                              <TableCell className="text-sm">
                                {format(new Date(contract.startDate), 'dd/MM/yyyy', { locale: pt })} - {format(new Date(contract.endDate), 'dd/MM/yyyy', { locale: pt })}
                              </TableCell>
                              <TableCell>
                                {contract.commissionRate ? `${contract.commissionRate}%` : '-'}
                              </TableCell>
                              <TableCell>
                                <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Payments Tab */}
              <TabsContent value="payments" className="space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Pagamentos a Fornecedores</CardTitle>
                    <Select onValueChange={(value) => handleNewPayment(value)}>
                      <SelectTrigger className="w-[200px]">
                        <Plus className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Novo Pagamento" />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.filter(s => s.isActive).map(supplier => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fornecedor</TableHead>
                          <TableHead>Descrição</TableHead>
                          <TableHead>Fatura</TableHead>
                          <TableHead>Vencimento</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map(payment => {
                          const supplier = suppliers.find(s => s.id === payment.supplierId);
                          const statusConfig = paymentStatusConfig[payment.status];
                          return (
                            <TableRow key={payment.id}>
                              <TableCell className="font-medium">{supplier?.name}</TableCell>
                              <TableCell>{payment.description}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {payment.invoiceNumber || '-'}
                              </TableCell>
                              <TableCell>
                                {format(new Date(payment.dueDate), 'dd/MM/yyyy', { locale: pt })}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(payment.amount)}
                              </TableCell>
                              <TableCell>
                                <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                              </TableCell>
                              <TableCell>
                                {(payment.status === 'pending' || payment.status === 'scheduled' || payment.status === 'overdue') && (
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleMarkPaymentPaid(payment.id)}
                                  >
                                    Pagar
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      {/* Dialogs */}
      <SupplierDetailsDialog
        supplier={selectedSupplier}
        contracts={selectedSupplier ? getContractsBySupplier(selectedSupplier.id) : []}
        payments={selectedSupplier ? getPaymentsBySupplier(selectedSupplier.id) : []}
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        onMarkPaymentPaid={handleMarkPaymentPaid}
      />

      <SupplierFormDialog
        supplier={editingSupplier}
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        onSave={handleSaveSupplier}
      />

      <ContractFormDialog
        contract={null}
        supplierId={selectedSupplierForAction}
        open={contractDialogOpen}
        onOpenChange={setContractDialogOpen}
        onSave={(data) => {
          addContract(data);
          toast({
            title: 'Contrato criado',
            description: 'O contrato foi adicionado com sucesso.',
          });
        }}
      />

      <PaymentFormDialog
        payment={null}
        supplierId={selectedSupplierForAction}
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSave={(data) => {
          addPayment(data);
          toast({
            title: 'Pagamento agendado',
            description: 'O pagamento foi adicionado com sucesso.',
          });
        }}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar Fornecedor</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que deseja eliminar {supplierToDelete?.name}? Esta ação irá também eliminar todos os contratos e pagamentos associados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
