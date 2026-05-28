export type TransactionType = 'income' | 'expense';
export type TransactionCategory = 'booking' | 'commission' | 'refund' | 'operational' | 'marketing' | 'salary' | 'other';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export type CommissionStatus = 'pending' | 'approved' | 'paid';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  amount: number;
  date: string;
  reference?: string;
  bookingId?: string;
  customerId?: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  bookingId?: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  notes?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Commission {
  id: string;
  agentId: string;
  agentName: string;
  agentType: 'internal' | 'external' | 'partner';
  bookingId: string;
  bookingValue: number;
  commissionRate: number;
  commissionAmount: number;
  status: CommissionStatus;
  createdDate: string;
  paidDate?: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  type: 'internal' | 'external' | 'partner';
  commissionRate: number;
  totalCommissions: number;
  pendingCommissions: number;
}

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  pendingInvoices: number;
  overdueInvoices: number;
  pendingCommissions: number;
}

export interface CashFlowEntry {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

export const transactionCategoryConfig: Record<TransactionCategory, { label: string; color: string }> = {
  booking: { label: 'Reserva', color: 'bg-primary/10 text-primary' },
  commission: { label: 'Comissão', color: 'bg-orange-100 text-orange-700' },
  refund: { label: 'Reembolso', color: 'bg-red-100 text-red-700' },
  operational: { label: 'Operacional', color: 'bg-blue-100 text-blue-700' },
  marketing: { label: 'Marketing', color: 'bg-purple-100 text-purple-700' },
  salary: { label: 'Salário', color: 'bg-teal-100 text-teal-700' },
  other: { label: 'Outro', color: 'bg-muted text-muted-foreground' },
};

export const invoiceStatusConfig: Record<InvoiceStatus, { label: string; color: string }> = {
  draft: { label: 'Rascunho', color: 'bg-muted text-muted-foreground' },
  sent: { label: 'Enviada', color: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Paga', color: 'bg-green-100 text-green-700' },
  overdue: { label: 'Vencida', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelada', color: 'bg-muted text-muted-foreground' },
};

export const commissionStatusConfig: Record<CommissionStatus, { label: string; color: string }> = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  approved: { label: 'Aprovada', color: 'bg-blue-100 text-blue-700' },
  paid: { label: 'Paga', color: 'bg-green-100 text-green-700' },
};
