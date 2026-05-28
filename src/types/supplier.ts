export type SupplierType = 'hotel' | 'airline' | 'transport' | 'tour_operator' | 'restaurant' | 'insurance' | 'other';
export type ContractStatus = 'active' | 'pending' | 'expired' | 'terminated';
export type PaymentStatus = 'scheduled' | 'pending' | 'paid' | 'overdue' | 'cancelled';
export type PaymentMethod = 'bank_transfer' | 'credit_card' | 'check' | 'cash';

export interface SupplierContact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface SupplierContract {
  id: string;
  supplierId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ContractStatus;
  terms: string;
  commissionRate?: number;
  negotiatedRates?: NegotiatedRate[];
  documentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NegotiatedRate {
  service: string;
  standardRate: number;
  negotiatedRate: number;
  discount: number;
  validUntil: string;
}

export interface SupplierPayment {
  id: string;
  supplierId: string;
  contractId?: string;
  amount: number;
  currency: string;
  description: string;
  dueDate: string;
  paidDate?: string;
  status: PaymentStatus;
  method?: PaymentMethod;
  reference?: string;
  invoiceNumber?: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  type: SupplierType;
  taxId: string;
  email: string;
  phone: string;
  website?: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  contacts: SupplierContact[];
  bankDetails?: {
    bankName: string;
    iban: string;
    swift: string;
  };
  rating: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const supplierTypeConfig: Record<SupplierType, { label: string; color: string }> = {
  hotel: { label: 'Hotel', color: 'bg-blue-100 text-blue-700' },
  airline: { label: 'Companhia Aérea', color: 'bg-sky-100 text-sky-700' },
  transport: { label: 'Transporte', color: 'bg-orange-100 text-orange-700' },
  tour_operator: { label: 'Operador Turístico', color: 'bg-green-100 text-green-700' },
  restaurant: { label: 'Restaurante', color: 'bg-amber-100 text-amber-700' },
  insurance: { label: 'Seguro', color: 'bg-purple-100 text-purple-700' },
  other: { label: 'Outro', color: 'bg-muted text-muted-foreground' },
};

export const contractStatusConfig: Record<ContractStatus, { label: string; color: string }> = {
  active: { label: 'Ativo', color: 'bg-green-100 text-green-700' },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  expired: { label: 'Expirado', color: 'bg-red-100 text-red-700' },
  terminated: { label: 'Terminado', color: 'bg-muted text-muted-foreground' },
};

export const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string }> = {
  scheduled: { label: 'Agendado', color: 'bg-blue-100 text-blue-700' },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  paid: { label: 'Pago', color: 'bg-green-100 text-green-700' },
  overdue: { label: 'Em Atraso', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelado', color: 'bg-muted text-muted-foreground' },
};

export const paymentMethodConfig: Record<PaymentMethod, { label: string }> = {
  bank_transfer: { label: 'Transferência Bancária' },
  credit_card: { label: 'Cartão de Crédito' },
  check: { label: 'Cheque' },
  cash: { label: 'Dinheiro' },
};
