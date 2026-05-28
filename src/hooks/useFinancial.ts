import { useState, useMemo } from "react";
import { Transaction, Invoice, Commission, Agent, CashFlowEntry } from "@/types/financial";
import { mockTransactions, mockInvoices, mockCommissions, mockAgents, mockCashFlow } from "@/data/financial";
import { financialService } from "@/services/financialService";

export const useFinancial = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [commissions, setCommissions] = useState<Commission[]>(mockCommissions);
  const [agents] = useState<Agent[]>(mockAgents);
  const [cashFlow] = useState<CashFlowEntry[]>(mockCashFlow);

  const summary = useMemo(
    () => financialService.calculateSummary(transactions, invoices, commissions),
    [transactions, invoices, commissions]
  );

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction = financialService.createTransaction(transaction);
    setTransactions((prev) => [newTransaction, ...prev]);
    return newTransaction;
  };

  const addInvoice = (invoice: Omit<Invoice, "id" | "number">) => {
    const newInvoice = financialService.createInvoice(invoice, invoices.length);
    setInvoices((prev) => [newInvoice, ...prev]);
    return newInvoice;
  };

  const updateInvoiceStatus = (invoiceId: string, status: Invoice["status"], paidDate?: string) => {
    setInvoices((prev) => financialService.updateInvoiceStatus(prev, invoiceId, status, paidDate));
  };

  const markInvoiceAsPaid = (invoiceId: string) => {
    const paidDate = new Date().toISOString().split("T")[0];
    updateInvoiceStatus(invoiceId, "paid", paidDate);
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (invoice) {
      addTransaction({
        type: "income", category: "booking",
        description: `Pagamento Fatura ${invoice.number}`,
        amount: invoice.total, date: paidDate,
        reference: invoice.number, customerId: invoice.customerId,
      });
    }
  };

  const approveCommission = (commissionId: string) => {
    setCommissions((prev) => financialService.approveCommission(prev, commissionId));
  };

  const payCommission = (commissionId: string) => {
    const result = financialService.payCommission(commissions, commissionId);
    setCommissions(result.commissions);
    if (result.expense) addTransaction(result.expense);
  };

  const getRevenueByCategory = () => financialService.getRevenueByCategory(transactions);
  const getExpensesByCategory = () => financialService.getExpensesByCategory(transactions);

  return {
    transactions, invoices, commissions, agents, cashFlow, summary,
    addTransaction, addInvoice, updateInvoiceStatus, markInvoiceAsPaid,
    approveCommission, payCommission, getRevenueByCategory, getExpensesByCategory,
  };
};
