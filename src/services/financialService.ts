import { Transaction, Invoice, Commission, FinancialSummary } from "@/types/financial";

export const financialService = {
  // Summary
  calculateSummary(
    transactions: Transaction[],
    invoices: Invoice[],
    commissions: Commission[]
  ): FinancialSummary {
    const totalRevenue = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    const pendingInvoices = invoices.filter((i) => i.status === "sent").length;
    const overdueInvoices = invoices.filter((i) => i.status === "overdue").length;
    const pendingCommissions = commissions
      .filter((c) => c.status === "pending" || c.status === "approved")
      .reduce((sum, c) => sum + c.commissionAmount, 0);

    return {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      pendingInvoices,
      overdueInvoices,
      pendingCommissions,
    };
  },

  // Transactions
  createTransaction(transaction: Omit<Transaction, "id">): Transaction {
    return { ...transaction, id: `tr-${Date.now()}` };
  },

  // Invoices
  createInvoice(invoice: Omit<Invoice, "id" | "number">, existingCount: number): Invoice {
    const invoiceNumber = `FAT-${new Date().getFullYear()}-${String(existingCount + 1).padStart(4, "0")}`;
    return { ...invoice, id: `inv-${Date.now()}`, number: invoiceNumber };
  },

  updateInvoiceStatus(
    invoices: Invoice[],
    invoiceId: string,
    status: Invoice["status"],
    paidDate?: string
  ): Invoice[] {
    return invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status, paidDate: paidDate || inv.paidDate } : inv
    );
  },

  // Commissions
  approveCommission(commissions: Commission[], id: string): Commission[] {
    return commissions.map((c) =>
      c.id === id ? { ...c, status: "approved" as const } : c
    );
  },

  payCommission(commissions: Commission[], id: string): { commissions: Commission[]; expense: Omit<Transaction, "id"> | null } {
    const commission = commissions.find((c) => c.id === id);
    if (!commission) return { commissions, expense: null };

    const paidDate = new Date().toISOString().split("T")[0];
    const updated = commissions.map((c) =>
      c.id === id ? { ...c, status: "paid" as const, paidDate } : c
    );

    const expense: Omit<Transaction, "id"> = {
      type: "expense",
      category: "commission",
      description: `Comissão ${commission.agentName} - ${commission.bookingId}`,
      amount: commission.commissionAmount,
      date: paidDate,
      reference: id,
    };

    return { commissions: updated, expense };
  },

  // Stats
  getRevenueByCategory(transactions: Transaction[]) {
    const categories = transactions.reduce((acc, t) => {
      if (t.type === "income") acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(categories).map(([category, amount]) => ({ category, amount }));
  },

  getExpensesByCategory(transactions: Transaction[]) {
    const categories = transactions.reduce((acc, t) => {
      if (t.type === "expense") acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(categories).map(([category, amount]) => ({ category, amount }));
  },
};
