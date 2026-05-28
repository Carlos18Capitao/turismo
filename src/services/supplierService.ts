import { Supplier, SupplierContract, SupplierPayment, SupplierType, ContractStatus, PaymentStatus } from "@/types/supplier";

export const supplierService = {
  // Supplier CRUD
  create(supplier: Omit<Supplier, "id" | "createdAt" | "updatedAt">): Supplier {
    const now = new Date().toISOString().split("T")[0];
    return { ...supplier, id: `sup-${Date.now()}`, createdAt: now, updatedAt: now };
  },

  update(suppliers: Supplier[], id: string, updates: Partial<Supplier>): Supplier[] {
    return suppliers.map((s) =>
      s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString().split("T")[0] } : s
    );
  },

  remove(suppliers: Supplier[], id: string): Supplier[] {
    return suppliers.filter((s) => s.id !== id);
  },

  toggleStatus(suppliers: Supplier[], id: string): Supplier[] {
    return suppliers.map((s) =>
      s.id === id ? { ...s, isActive: !s.isActive, updatedAt: new Date().toISOString().split("T")[0] } : s
    );
  },

  findById(suppliers: Supplier[], id: string): Supplier | undefined {
    return suppliers.find((s) => s.id === id);
  },

  // Contracts
  createContract(contract: Omit<SupplierContract, "id" | "createdAt" | "updatedAt">): SupplierContract {
    const now = new Date().toISOString().split("T")[0];
    return { ...contract, id: `con-${Date.now()}`, createdAt: now, updatedAt: now };
  },

  updateContract(contracts: SupplierContract[], id: string, updates: Partial<SupplierContract>): SupplierContract[] {
    return contracts.map((c) =>
      c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString().split("T")[0] } : c
    );
  },

  removeContract(contracts: SupplierContract[], id: string): SupplierContract[] {
    return contracts.filter((c) => c.id !== id);
  },

  getContractsBySupplier(contracts: SupplierContract[], supplierId: string): SupplierContract[] {
    return contracts.filter((c) => c.supplierId === supplierId);
  },

  getActiveContracts(contracts: SupplierContract[], supplierId: string): SupplierContract[] {
    return contracts.filter((c) => c.supplierId === supplierId && c.status === "active");
  },

  // Payments
  createPayment(payment: Omit<SupplierPayment, "id">): SupplierPayment {
    return { ...payment, id: `pay-${Date.now()}` };
  },

  updatePayment(payments: SupplierPayment[], id: string, updates: Partial<SupplierPayment>): SupplierPayment[] {
    return payments.map((p) => (p.id === id ? { ...p, ...updates } : p));
  },

  markPaymentAsPaid(
    payments: SupplierPayment[],
    id: string,
    method: SupplierPayment["method"],
    reference?: string
  ): SupplierPayment[] {
    return payments.map((p) =>
      p.id === id
        ? { ...p, status: "paid" as PaymentStatus, paidDate: new Date().toISOString().split("T")[0], method, reference }
        : p
    );
  },

  cancelPayment(payments: SupplierPayment[], id: string): SupplierPayment[] {
    return payments.map((p) => (p.id === id ? { ...p, status: "cancelled" as PaymentStatus } : p));
  },

  getPaymentsBySupplier(payments: SupplierPayment[], supplierId: string): SupplierPayment[] {
    return payments.filter((p) => p.supplierId === supplierId);
  },

  // Stats
  calculateStats(suppliers: Supplier[], contracts: SupplierContract[], payments: SupplierPayment[]) {
    const activeSuppliers = suppliers.filter((s) => s.isActive).length;
    const activeContracts = contracts.filter((c) => c.status === "active").length;
    const pendingPayments = payments.filter((p) => p.status === "pending" || p.status === "scheduled");
    const overduePayments = payments.filter((p) => p.status === "overdue");

    const suppliersByType = suppliers.reduce((acc, s) => {
      acc[s.type] = (acc[s.type] || 0) + 1;
      return acc;
    }, {} as Record<SupplierType, number>);

    const contractsByStatus = contracts.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {} as Record<ContractStatus, number>);

    return {
      totalSuppliers: suppliers.length,
      activeSuppliers,
      inactiveSuppliers: suppliers.length - activeSuppliers,
      totalContracts: contracts.length,
      activeContracts,
      expiredContracts: contracts.filter((c) => c.status === "expired").length,
      pendingPaymentsCount: pendingPayments.length,
      overduePaymentsCount: overduePayments.length,
      totalPendingAmount: pendingPayments.reduce((sum, p) => sum + p.amount, 0),
      totalOverdueAmount: overduePayments.reduce((sum, p) => sum + p.amount, 0),
      suppliersByType,
      contractsByStatus,
      averageRating: suppliers.length > 0 ? suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length : 0,
    };
  },
};
