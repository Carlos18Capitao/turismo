import { Booking, BookingStatus, PaymentStatus } from "@/types/booking";

export const bookingService = {
  generateBookingNumber(): string {
    const prefix = "BK";
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  },

  generateConfirmationCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },

  create(
    data: Omit<Booking, "id" | "bookingNumber" | "confirmationCode" | "createdAt" | "updatedAt">
  ): Booking {
    return {
      ...data,
      id: crypto.randomUUID(),
      bookingNumber: this.generateBookingNumber(),
      confirmationCode: this.generateConfirmationCode(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  updateStatus(bookings: Booking[], id: string, status: BookingStatus): Booking[] {
    return bookings.map((b) =>
      b.id === id ? { ...b, status, updatedAt: new Date() } : b
    );
  },

  updatePaymentStatus(
    bookings: Booking[],
    id: string,
    paymentStatus: PaymentStatus,
    transactionId?: string
  ): Booking[] {
    return bookings.map((b) =>
      b.id === id
        ? {
            ...b,
            payment: {
              ...b.payment,
              status: paymentStatus,
              transactionId,
              processedAt: paymentStatus === "paid" ? new Date() : undefined,
            },
            status: paymentStatus === "paid" ? "confirmed" : b.status,
            updatedAt: new Date(),
          }
        : b
    );
  },

  findById(bookings: Booking[], id: string): Booking | undefined {
    return bookings.find((b) => b.id === id);
  },
};
