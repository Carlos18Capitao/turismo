export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";
export type PaymentMethod = "credit_card" | "debit_card" | "bank_transfer" | "simulated";

export interface Traveler {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  documentType: "passport" | "id_card";
  documentNumber: string;
  nationality: string;
}

export interface BookingExtra {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
}

export interface Payment {
  id: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  processedAt?: Date;
}

export interface Booking {
  id: string;
  bookingNumber: string;
  confirmationCode: string;
  productId: string;
  productName: string;
  productType: string;
  product?: {
    id: string;
    location?: { lat: number; lng: number; name?: string; address?: string } | null;
  } | null;
  variantId?: string;
  variantName?: string;
  travelers: Traveler[];
  extras: BookingExtra[];
  checkIn: string;
  checkOut: string;
  quantity: number;
  basePrice: number;
  extrasTotal: number;
  totalPrice: number;
  status: BookingStatus;
  payment: Payment;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchFilters {
  destination: string;
  checkIn: string;
  checkOut: string;
  productType: string;
  minPrice: number;
  maxPrice: number;
  guests: number;
  sortBy: "price_asc" | "price_desc" | "name" | "availability";
}

export const bookingStatusConfig: Record<BookingStatus, { label: string; className: string }> = {
  pending: { label: "Pendente", className: "bg-warning/10 text-warning border-warning/20" },
  confirmed: { label: "Confirmada", className: "bg-success/10 text-success border-success/20" },
  cancelled: { label: "Cancelada", className: "bg-destructive/10 text-destructive border-destructive/20" },
  completed: { label: "Concluída", className: "bg-primary/10 text-primary border-primary/20" },
};

export const paymentStatusConfig: Record<PaymentStatus, { label: string; className: string }> = {
  pending: { label: "Pendente", className: "bg-warning/10 text-warning" },
  paid: { label: "Pago", className: "bg-success/10 text-success" },
  refunded: { label: "Reembolsado", className: "bg-muted text-muted-foreground" },
  failed: { label: "Falhou", className: "bg-destructive/10 text-destructive" },
};

export const availableExtras: Omit<BookingExtra, "quantity">[] = [
  { id: "1", name: "Seguro Viagem", description: "Cobertura completa durante toda a viagem", price: 45 },
  { id: "2", name: "Transfer Aeroporto", description: "Transporte privado do/para aeroporto", price: 60 },
  { id: "3", name: "Guia Turístico", description: "Guia local especializado", price: 80 },
  { id: "4", name: "Upgrade Quarto", description: "Quarto com vista superior", price: 120 },
  { id: "5", name: "Meia Pensão", description: "Pequeno-almoço e jantar incluídos", price: 55 },
  { id: "6", name: "Excursão Extra", description: "Passeio adicional guiado", price: 75 },
];
