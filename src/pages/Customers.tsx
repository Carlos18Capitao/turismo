import { useState, useMemo } from "react";
import { Customer, CustomerSegment } from "@/types/customer";
import type { CustomerWritePayload } from "@/services/customersApi";
import { useCustomers } from "@/hooks/useCustomers";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CustomerCard } from "@/components/customers/CustomerCard";
import { CustomerDetailsDialog } from "@/components/customers/CustomerDetailsDialog";
import { CustomerFormDialog } from "@/components/customers/CustomerFormDialog";
import { ContactDialog } from "@/components/customers/ContactDialog";
import { FeedbackStatsCard } from "@/components/customers/FeedbackStatsCard";
import { SegmentStatsCard } from "@/components/customers/SegmentStatsCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Search, Plus, Download, Upload } from "lucide-react";
import { toast } from "sonner";

type SortOption = "name" | "recent" | "bookings" | "spent" | "rating";

export default function Customers() {
  const {
    customers,
    getCustomerInteractions,
    getCustomerFeedback,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addInteraction,
    respondToFeedback,
    getSegmentStats,
    getSatisfactionStats,
    searchCustomers,
  } = useCustomers();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSegment, setSelectedSegment] = useState<CustomerSegment | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const segmentStats = getSegmentStats();
  const satisfactionStats = getSatisfactionStats();

  const filteredCustomers = useMemo(() => {
    let result = searchQuery ? searchCustomers(searchQuery) : customers;
    
    if (selectedSegment) {
      result = result.filter((c) => c.segment === selectedSegment);
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        case "recent":
          return new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime();
        case "bookings":
          return b.totalBookings - a.totalBookings;
        case "spent":
          return b.totalSpent - a.totalSpent;
        case "rating":
          return b.averageRating - a.averageRating;
        default:
          return 0;
      }
    });

    return result;
  }, [customers, searchQuery, selectedSegment, sortBy, searchCustomers]);

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailsOpen(true);
  };

  const handleContactCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setContactOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormOpen(true);
  };

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setFormOpen(true);
  };

  const handleSaveCustomer = async (customerData: CustomerWritePayload) => {
    if (editingCustomer) {
      await updateCustomer(editingCustomer.id, customerData);
    } else {
      await addCustomer(customerData as Omit<Customer, "id" | "createdAt" | "lastActivityAt">);
    }
  };

  const handleSendMessage = (interaction: Parameters<typeof addInteraction>[0]) => {
    addInteraction(interaction);
  };

  const handleRespondToFeedback = (feedbackId: string, response: string) => {
    respondToFeedback(feedbackId, response);
  };

  const requestDeleteCustomer = (customer: Customer) => {
    setCustomerToDelete(customer);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDeleteCustomer = async () => {
    if (!customerToDelete) return;
    try {
      await deleteCustomer(customerToDelete.id);
      toast.success("Cliente eliminado com sucesso");
      if (selectedCustomer?.id === customerToDelete.id) {
        setSelectedCustomer(null);
        setDetailsOpen(false);
      }
      if (editingCustomer?.id === customerToDelete.id) {
        setEditingCustomer(null);
        setFormOpen(false);
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Falha ao eliminar cliente");
    }
    setDeleteDialogOpen(false);
    setCustomerToDelete(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Gestão de Clientes</h1>
              <p className="text-muted-foreground">
                {customers.length} clientes registados
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-2" />
                Importar
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
              <Button onClick={handleAddCustomer}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Cliente
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SegmentStatsCard
              stats={segmentStats}
              onSegmentClick={setSelectedSegment}
              selectedSegment={selectedSegment}
            />
            <FeedbackStatsCard
              averageRating={satisfactionStats.average}
              totalFeedback={Object.values(satisfactionStats.distribution).reduce((a, b) => a + b, 0)}
              distribution={satisfactionStats.distribution}
              totalCustomers={customers.length}
            />
          </div>

          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar por nome, email ou telefone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Mais Recentes</SelectItem>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="bookings">Nº Reservas</SelectItem>
                <SelectItem value="spent">Total Gasto</SelectItem>
                <SelectItem value="rating">Avaliação</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Customer Grid */}
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum cliente encontrado</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCustomers.map((customer) => (
                <CustomerCard
                  key={customer.id}
                  customer={customer}
                  onView={handleViewCustomer}
                  onEdit={handleEditCustomer}
                  onContact={handleContactCustomer}
                  onDelete={requestDeleteCustomer}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Dialogs */}
      <CustomerDetailsDialog
        customer={selectedCustomer}
        interactions={selectedCustomer ? getCustomerInteractions(selectedCustomer.id) : []}
        feedback={selectedCustomer ? getCustomerFeedback(selectedCustomer.id) : []}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onRespondToFeedback={handleRespondToFeedback}
        onDelete={requestDeleteCustomer}
      />

      <CustomerFormDialog
        customer={editingCustomer}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSave={handleSaveCustomer}
      />

      <ContactDialog
        customer={selectedCustomer}
        open={contactOpen}
        onOpenChange={setContactOpen}
        onSendMessage={handleSendMessage}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar cliente</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <span>
                Tem a certeza que deseja eliminar{" "}
                <strong>
                  {customerToDelete?.firstName} {customerToDelete?.lastName}
                </strong>
                ? Esta ação não pode ser revertida.
              </span>
              {customerToDelete?.userId ? (
                <span className="block text-foreground">
                  A conta de acesso ao portal associada também será eliminada.
                </span>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteCustomer}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
