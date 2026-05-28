import { useEffect, useMemo, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CalendarCheck, 
  FileText, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Download,
  MapPin,
  Calendar,
  Users as UsersIcon,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { formatCurrency } from "@/lib/currency";
import { BookingDetailsDialog } from "@/components/bookings/BookingDetailsDialog";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/apiClient";
import { useToast } from "@/hooks/use-toast";
import type { Booking } from "@/types/booking";
import { mapBookingToDisplayItem, type BookingDisplayItem } from "@/lib/bookingDisplay";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription as AlertDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function toDateSafe(v: unknown): Date {
  const d = v instanceof Date ? v : new Date(String(v ?? ""));
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

const STATUS_CONFIG = {
  pending: { label: 'Pendente', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: Clock },
  confirmed: { label: 'Confirmada', color: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle2 },
  completed: { label: 'Concluída', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: CheckCircle2 },
  cancelled: { label: 'Cancelada', color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle },
};

export default function MyBookings() {
  const { currentUser, getRoleName } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<BookingDisplayItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<BookingDisplayItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [modifyOpen, setModifyOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [modifyDraft, setModifyDraft] = useState<{ checkIn: string; checkOut: string; guests: number; notes: string }>({
    checkIn: "",
    checkOut: "",
    guests: 1,
    notes: "",
  });
  const [isMutating, setIsMutating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    (async () => {
      try {
        // Backend returns a paginator object; we accept both shapes.
        const res = await apiFetch<any>("/bookings?perPage=100");
        const rows: Booking[] = Array.isArray(res) ? res : (res?.data ?? []);
        const mapped = rows.map(mapBookingToDisplayItem);
        if (!cancelled) setBookings(mapped);
      } catch (err) {
        console.error("Failed to load bookings:", err);
        if (!cancelled) {
          setBookings([]);
          toast({
            title: "Erro ao carregar reservas",
            description: "Não foi possível carregar as reservas do servidor.",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const stats = useMemo(
    () => ({
      total: bookings.length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      pending: bookings.filter((b) => b.status === "pending").length,
      completed: bookings.filter((b) => b.status === "completed").length,
    }),
    [bookings]
  );

  const openModify = (booking: BookingDisplayItem) => {
    const toISO = (d: Date) => {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    };
    setSelectedBooking(booking);
    setModifyDraft({
      checkIn: toISO(booking.startDate),
      checkOut: toISO(booking.endDate),
      guests: booking.guests,
      notes: booking.notes ?? "",
    });
    setModifyOpen(true);
  };

  const submitModify = async () => {
    if (!selectedBooking) return;
    setIsMutating(true);
    try {
      await apiFetch(`/bookings/${selectedBooking.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          checkIn: modifyDraft.checkIn,
          checkOut: modifyDraft.checkOut,
          quantity: modifyDraft.guests,
          notes: modifyDraft.notes,
        }),
      });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id
            ? {
                ...b,
                startDate: toDateSafe(modifyDraft.checkIn),
                endDate: toDateSafe(modifyDraft.checkOut),
                guests: modifyDraft.guests,
                notes: modifyDraft.notes,
              }
            : b
        )
      );
      toast({ title: "Reserva atualizada", description: "A sua reserva foi modificada com sucesso." });
      setModifyOpen(false);
    } catch (err) {
      console.error("Failed to modify booking:", err);
      toast({
        title: "Erro ao modificar reserva",
        description: "Não foi possível modificar a reserva. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsMutating(false);
    }
  };

  const openCancel = (booking: BookingDisplayItem) => {
    setSelectedBooking(booking);
    setCancelOpen(true);
  };

  const confirmCancel = async () => {
    if (!selectedBooking) return;
    setIsMutating(true);
    try {
      await apiFetch(`/bookings/${selectedBooking.id}/cancel`, { method: "POST" });
      setBookings((prev) => prev.map((b) => (b.id === selectedBooking.id ? { ...b, status: "cancelled" } : b)));
      toast({ title: "Reserva cancelada", description: "A reserva foi cancelada com sucesso." });
      setCancelOpen(false);
    } catch (err) {
      console.error("Failed to cancel booking:", err);
      toast({
        title: "Erro ao cancelar reserva",
        description: "Não foi possível cancelar a reserva. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden flex bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Minhas Reservas</h1>
            <p className="text-muted-foreground">
              Visualize e gerencie as suas reservas de viagem
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <CalendarCheck className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.confirmed}</p>
                    <p className="text-sm text-muted-foreground">Confirmadas</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.pending}</p>
                    <p className="text-sm text-muted-foreground">Pendentes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.completed}</p>
                    <p className="text-sm text-muted-foreground">Concluídas</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bookings List */}
          <div className="space-y-4">
            {isLoading ? (
              <Card className="border border-border/70 shadow-sm">
                <CardContent className="p-6 text-sm text-muted-foreground">
                  A carregar reservas...
                </CardContent>
              </Card>
            ) : bookings.length === 0 ? (
              <Card className="border border-border/70 shadow-sm">
                <CardContent className="p-6 text-sm text-muted-foreground">
                  Nenhuma reserva encontrada.
                </CardContent>
              </Card>
            ) : (
            bookings.map((booking) => {
              const StatusIcon = STATUS_CONFIG[booking.status].icon;
              return (
                <Card
                  key={booking.id}
                  className="border border-border/70 shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-6">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <h3 className="font-semibold text-lg text-foreground truncate">
                            {booking.productName}
                          </h3>
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs font-medium border",
                              STATUS_CONFIG[booking.status].color
                            )}
                          >
                            <StatusIcon className="w-3.5 h-3.5 mr-1" />
                            {STATUS_CONFIG[booking.status].label}
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-4 h-4 shrink-0" />
                            <span className="font-mono text-xs sm:text-sm truncate" title={booking.destination}>
                              {booking.destination}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {format(booking.startDate, "dd MMM yyyy", { locale: pt })}
                              {booking.startDate.getTime() !== booking.endDate.getTime() && (
                                <> - {format(booking.endDate, "dd MMM yyyy", { locale: pt })}</>
                              )}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <UsersIcon className="w-4 h-4" />
                            <span>{booking.guests} {booking.guests === 1 ? 'pessoa' : 'pessoas'}</span>
                          </div>
                        </div>

                        <div className="mt-3 text-xs text-muted-foreground">
                          Código: <span className="font-mono">{booking.confirmationCode}</span>
                          {' • '}
                          Reservado em {format(booking.bookingDate, "dd/MM/yyyy", { locale: pt })}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3 shrink-0">
                        <div className="flex items-center gap-2">
                          {(booking.hasVoucher || booking.hasTickets || booking.hasItinerary) && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-9 px-3 rounded-md"
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Documentos
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {booking.hasVoucher && (
                                  <DropdownMenuItem>
                                    <FileText className="w-4 h-4 mr-2" />
                                    Voucher
                                  </DropdownMenuItem>
                                )}
                                {booking.hasTickets && (
                                  <DropdownMenuItem>
                                    <FileText className="w-4 h-4 mr-2" />
                                    Bilhetes
                                  </DropdownMenuItem>
                                )}
                                {booking.hasItinerary && (
                                  <DropdownMenuItem>
                                    <FileText className="w-4 h-4 mr-2" />
                                    Itinerário
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-md"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => { setSelectedBooking(booking); setDetailsOpen(true); }}>
                                Ver Detalhes
                              </DropdownMenuItem>
                              {booking.status === 'confirmed' && (
                                <>
                                  <DropdownMenuItem onClick={() => openModify(booking)}>
                                    Modificar Reserva
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-destructive" onClick={() => openCancel(booking)}>
                                    Cancelar Reserva
                                  </DropdownMenuItem>
                                </>
                              )}
                              {booking.status === 'completed' && (
                                <DropdownMenuItem>Deixar Avaliação</DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <div className="text-right font-semibold text-foreground tabular-nums">
                          {formatCurrency(booking.totalPrice)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }))}
          </div>
        </main>
      </div>

      <BookingDetailsDialog
        booking={selectedBooking}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />

      {/* Modify Booking Dialog */}
      <Dialog open={modifyOpen} onOpenChange={setModifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modificar Reserva</DialogTitle>
            <DialogDescription>Ajuste as datas, nº de viajantes ou notas.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mod-checkin">Check-in</Label>
                <Input
                  id="mod-checkin"
                  type="date"
                  value={modifyDraft.checkIn}
                  onChange={(e) => setModifyDraft((p) => ({ ...p, checkIn: e.target.value }))}
                  disabled={isMutating}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mod-checkout">Check-out</Label>
                <Input
                  id="mod-checkout"
                  type="date"
                  value={modifyDraft.checkOut}
                  onChange={(e) => setModifyDraft((p) => ({ ...p, checkOut: e.target.value }))}
                  disabled={isMutating}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mod-guests">Viajantes</Label>
              <Input
                id="mod-guests"
                type="number"
                min={1}
                value={modifyDraft.guests}
                onChange={(e) => setModifyDraft((p) => ({ ...p, guests: Math.max(1, Number(e.target.value || 1)) }))}
                disabled={isMutating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mod-notes">Notas</Label>
              <Textarea
                id="mod-notes"
                value={modifyDraft.notes}
                onChange={(e) => setModifyDraft((p) => ({ ...p, notes: e.target.value }))}
                disabled={isMutating}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModifyOpen(false)} disabled={isMutating}>
              Cancelar
            </Button>
            <Button onClick={submitModify} disabled={isMutating || !modifyDraft.checkIn || !modifyDraft.checkOut}>
              Guardar alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Booking Confirm */}
      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Reserva</AlertDialogTitle>
            <AlertDescription>
              Esta ação não pode ser desfeita. Tem a certeza que quer cancelar a reserva?
            </AlertDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating}>Voltar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                void confirmCancel();
              }}
              disabled={isMutating}
            >
              Cancelar reserva
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
