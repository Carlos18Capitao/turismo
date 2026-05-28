import { useState } from "react";
import { Booking, BookingStatus, PaymentStatus } from "@/types/booking";
import { bookingService } from "@/services/bookingService";
import { useToast } from "@/hooks/use-toast";

export const useBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const { toast } = useToast();

  const createBooking = (data: Omit<Booking, "id" | "bookingNumber" | "confirmationCode" | "createdAt" | "updatedAt">) => {
    const newBooking = bookingService.create(data);
    setBookings((prev) => [...prev, newBooking]);
    toast({ title: "Reserva criada", description: `Reserva ${newBooking.bookingNumber} criada com sucesso!` });
    return newBooking;
  };

  const updateBookingStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) => bookingService.updateStatus(prev, id, status));
    toast({ title: "Estado atualizado", description: `Estado da reserva alterado para ${status}` });
  };

  const updatePaymentStatus = (id: string, paymentStatus: PaymentStatus, transactionId?: string) => {
    setBookings((prev) => bookingService.updatePaymentStatus(prev, id, paymentStatus, transactionId));
    toast({
      title: "Pagamento processado",
      description: paymentStatus === "paid" ? "Pagamento confirmado com sucesso!" : "Estado do pagamento atualizado",
    });
  };

  const cancelBooking = (id: string) => {
    updateBookingStatus(id, "cancelled");
    toast({ title: "Reserva cancelada", description: "A reserva foi cancelada com sucesso" });
  };

  const getBookingById = (id: string) => bookingService.findById(bookings, id);

  return { bookings, createBooking, updateBookingStatus, updatePaymentStatus, cancelBooking, getBookingById };
};
