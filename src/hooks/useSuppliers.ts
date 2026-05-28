import { useEffect, useState, useCallback, useMemo } from "react";
import { Supplier, SupplierContract, SupplierPayment } from "@/types/supplier";
import { mockSuppliers, mockContracts, mockSupplierPayments } from "@/data/suppliers";
import { supplierService } from "@/services/supplierService";
import * as suppliersApi from "@/services/suppliersApi";

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [contracts, setContracts] = useState<SupplierContract[]>([]);
  const [payments, setPayments] = useState<SupplierPayment[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await suppliersApi.listSuppliers({ perPage: 200 });
        if (!cancelled) setSuppliers(data);
      } catch {
        // Keep UI usable even if backend isn't running yet.
        if (!cancelled) {
          setSuppliers(mockSuppliers);
          setContracts(mockContracts);
          setPayments(mockSupplierPayments);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Supplier operations
  const addSupplier = useCallback(
    async (supplier: Omit<Supplier, "id" | "createdAt" | "updatedAt">) => {
      const created = await suppliersApi.createSupplier(supplier);
      setSuppliers((prev) => [...prev, created]);
      return created;
    },
    []
  );

  const updateSupplier = useCallback(async (id: string, updates: Partial<Supplier>) => {
    const updated = await suppliersApi.updateSupplier(id, updates);
    setSuppliers((prev) => prev.map((s) => (s.id === id ? updated : s)));
    return updated;
  }, []);

  const deleteSupplier = useCallback(async (id: string) => {
    await suppliersApi.deleteSupplier(id);
    setSuppliers((prev) => supplierService.remove(prev, id));
    setContracts((prev) => prev.filter((c) => c.supplierId !== id));
    setPayments((prev) => prev.filter((p) => p.supplierId !== id));
  }, []);

  const toggleSupplierStatus = useCallback(async (id: string) => {
    const current = supplierService.findById(suppliers, id);
    const next = !(current?.isActive ?? true);
    const updated = await suppliersApi.updateSupplier(id, { isActive: next });
    setSuppliers((prev) => prev.map((s) => (s.id === id ? updated : s)));
    return updated;
  }, [suppliers]);

  // Contract operations
  const addContract = useCallback((contract: Omit<SupplierContract, "id" | "createdAt" | "updatedAt">) => {
    const newContract = supplierService.createContract(contract);
    setContracts((prev) => [...prev, newContract]);
    return newContract;
  }, []);

  const updateContract = useCallback((id: string, updates: Partial<SupplierContract>) => {
    setContracts((prev) => supplierService.updateContract(prev, id, updates));
  }, []);

  const deleteContract = useCallback((id: string) => {
    setContracts((prev) => supplierService.removeContract(prev, id));
  }, []);

  // Payment operations
  const addPayment = useCallback((payment: Omit<SupplierPayment, "id">) => {
    const newPayment = supplierService.createPayment(payment);
    setPayments((prev) => [...prev, newPayment]);
    return newPayment;
  }, []);

  const updatePayment = useCallback((id: string, updates: Partial<SupplierPayment>) => {
    setPayments((prev) => supplierService.updatePayment(prev, id, updates));
  }, []);

  const markPaymentAsPaid = useCallback((id: string, method: SupplierPayment["method"], reference?: string) => {
    setPayments((prev) => supplierService.markPaymentAsPaid(prev, id, method, reference));
  }, []);

  const cancelPayment = useCallback((id: string) => {
    setPayments((prev) => supplierService.cancelPayment(prev, id));
  }, []);

  // Getters
  const getSupplierById = useCallback((id: string) => supplierService.findById(suppliers, id), [suppliers]);
  const getContractsBySupplier = useCallback((supplierId: string) => supplierService.getContractsBySupplier(contracts, supplierId), [contracts]);
  const getPaymentsBySupplier = useCallback((supplierId: string) => supplierService.getPaymentsBySupplier(payments, supplierId), [payments]);
  const getActiveContracts = useCallback((supplierId: string) => supplierService.getActiveContracts(contracts, supplierId), [contracts]);

  // Stats
  const stats = useMemo(() => supplierService.calculateStats(suppliers, contracts, payments), [suppliers, contracts, payments]);

  return {
    suppliers, contracts, payments, stats,
    addSupplier, updateSupplier, deleteSupplier, toggleSupplierStatus,
    addContract, updateContract, deleteContract,
    addPayment, updatePayment, markPaymentAsPaid, cancelPayment,
    getSupplierById, getContractsBySupplier, getPaymentsBySupplier, getActiveContracts,
  };
}
