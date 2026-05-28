import { useEffect, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { CalendarCheck, MapPin, Calendar, Users, Hash, CreditCard, Clock, CheckCircle2, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/apiClient";
import type { Booking } from "@/types/booking";
import {
  bookingActivityDateTimeDisplays,
  mapBookingToDisplayItem,
  type BookingDisplayItem,
} from "@/lib/bookingDisplay";
import { formatProductLocationCoordinates } from "@/lib/bookingLocation";
import type { Product } from "@/types/product";

interface BookingDetailsDialogProps {
  booking: BookingDisplayItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STATUS_CONFIG = {
  pending: { label: "Pendente", color: "bg-yellow-50 text-yellow-700 border-yellow-200", icon: Clock },
  confirmed: { label: "Confirmada", color: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
  completed: { label: "Concluída", color: "bg-blue-50 text-blue-700 border-blue-200", icon: CheckCircle2 },
  cancelled: { label: "Cancelada", color: "bg-red-50 text-red-700 border-red-200", icon: XCircle },
};

const TYPE_LABELS: Record<string, string> = {
  package: "Pacote",
  flight: "Voo",
  hotel: "Hotel",
  car: "Carro",
  activity: "Atividade",
};

export const BookingDetailsDialog = ({ booking, open, onOpenChange }: BookingDetailsDialogProps) => {
  const [detail, setDetail] = useState<BookingDisplayItem | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    if (!open || !booking?.id) {
      setDetail(null);
      return;
    }

    setDetail(booking);
    let cancelled = false;
    setIsLoadingDetail(true);

    (async () => {
      try {
        const full = await apiFetch<Booking>(`/bookings/${booking.id}`);
        let product: Product | undefined;

        if (full.productId) {
          try {
            product = await apiFetch<Product>(`/products/${full.productId}`);
          } catch {
            product = full.product ?? undefined;
          }
        }

        let item = mapBookingToDisplayItem(full, product);
        const dateTimes = bookingActivityDateTimeDisplays(
          product,
          String(full.checkIn ?? ""),
          String(full.checkOut ?? "")
        );

        const coords = product ? formatProductLocationCoordinates(product.location) : null;
        item = {
          ...item,
          ...dateTimes,
          ...(coords ? { destination: coords } : {}),
        };

        if (!cancelled) setDetail(item);
      } catch {
        if (!cancelled) setDetail(booking);
      } finally {
        if (!cancelled) setIsLoadingDetail(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, booking]);

  if (!booking || !detail) return null;
  const StatusIcon = STATUS_CONFIG[detail.status].icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0">
        <div className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <DialogHeader className="px-6 py-5 relative">
            <DialogClose
              className={cn(
                "absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md border border-border/60 bg-background/70 text-muted-foreground",
                "hover:bg-muted/40 hover:text-foreground transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              )}
              aria-label="Fechar"
            >
              <XCircle className="h-4 w-4" />
            </DialogClose>

            <DialogTitle className="flex items-center gap-2 text-lg">
              <CalendarCheck className="w-5 h-5 text-primary" />
              Detalhes da Reserva
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 pb-6 pt-5">
          <section className="rounded-xl border border-border bg-card/60 shadow-sm p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-semibold text-lg text-foreground truncate">{detail.productName}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {TYPE_LABELS[detail.productType] || detail.productType}
                </p>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium border whitespace-nowrap",
                  STATUS_CONFIG[detail.status].color
                )}
              >
                <StatusIcon className="w-3.5 h-3.5 mr-1" />
                {STATUS_CONFIG[detail.status].label}
              </Badge>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card/60 shadow-sm">
            <header className="px-4 py-3 border-b border-border/60">
              <h4 className="text-sm font-semibold text-foreground">Informações</h4>
            </header>
            <div className="p-4">
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Código</p>
                  <p className="font-medium font-mono flex items-center gap-1 mt-1">
                    <Hash className="w-3.5 h-3.5" />
                    {detail.confirmationCode}
                  </p>
                </div>

                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Coordenadas</p>
                  <p
                    className={cn(
                      "font-medium flex items-center gap-1 mt-1 font-mono text-xs sm:text-sm",
                      isLoadingDetail && detail.destination === "—" && "text-muted-foreground"
                    )}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {isLoadingDetail && detail.destination === "—" ? "A carregar…" : detail.destination}
                  </p>
                </div>

                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Viajantes</p>
                  <p className="font-medium flex items-center gap-1 mt-1">
                    <Users className="w-3.5 h-3.5" />
                    {detail.guests} {detail.guests === 1 ? "pessoa" : "pessoas"}
                  </p>
                </div>

                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">Data da Reserva</p>
                  <p className="font-medium mt-1 tabular-nums">
                    {format(detail.bookingDate, "dd MMM yyyy", { locale: pt })}
                  </p>
                </div>

                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">
                    {detail.productType === "activity" ? "Início da atividade" : "Data de Início"}
                  </p>
                  <p
                    className={cn(
                      "font-medium flex items-center gap-1 mt-1 tabular-nums",
                      isLoadingDetail &&
                        detail.startDateTimeDisplay === "—" &&
                        "text-muted-foreground"
                    )}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    {isLoadingDetail && detail.productType === "activity"
                      ? "A carregar…"
                      : detail.startDateTimeDisplay}
                  </p>
                </div>

                <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground">
                    {detail.productType === "activity" ? "Fim da atividade" : "Data de Fim"}
                  </p>
                  <p
                    className={cn(
                      "font-medium flex items-center gap-1 mt-1 tabular-nums",
                      isLoadingDetail &&
                        detail.endDateTimeDisplay === "—" &&
                        "text-muted-foreground"
                    )}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    {isLoadingDetail && detail.productType === "activity"
                      ? "A carregar…"
                      : detail.endDateTimeDisplay}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card/60 shadow-sm">
            <header className="px-4 py-3 border-b border-border/60">
              <h4 className="text-sm font-semibold text-foreground">Documentos</h4>
            </header>
            <div className="p-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant={detail.hasVoucher ? "default" : "outline"} className="rounded-full">
                  Voucher {detail.hasVoucher ? "✓" : "✗"}
                </Badge>
                <Badge variant={detail.hasTickets ? "default" : "outline"} className="rounded-full">
                  Bilhetes {detail.hasTickets ? "✓" : "✗"}
                </Badge>
                <Badge variant={detail.hasItinerary ? "default" : "outline"} className="rounded-full">
                  Itinerário {detail.hasItinerary ? "✓" : "✗"}
                </Badge>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-primary/5 shadow-sm p-4">
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Total
              </span>
              <span className="text-2xl font-bold text-foreground tabular-nums">
                {formatCurrency(detail.totalPrice)}
              </span>
            </div>
          </section>

          <Separator className="opacity-0" />
        </div>
      </DialogContent>
    </Dialog>
  );
};
