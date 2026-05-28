import { useEffect, useState, useCallback } from "react";
import { Customer, CustomerInteraction, CustomerFeedback, CustomerSegment } from "@/types/customer";
import { mockCustomers, mockInteractions, mockFeedback } from "@/data/customers";
import { customerService } from "@/services/customerService";
import * as customersApi from "@/services/customersApi";
import type { CustomerWritePayload } from "@/services/customersApi";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [interactions, setInteractions] = useState<CustomerInteraction[]>([]);
  const [feedback, setFeedback] = useState<CustomerFeedback[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await customersApi.listCustomers({ perPage: 200 });
        if (!cancelled) setCustomers(data);
      } catch (e) {
        // Keep UI usable even if backend isn't running yet.
        if (!cancelled) {
          setCustomers(mockCustomers);
          setInteractions(mockInteractions);
          setFeedback(mockFeedback);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const getCustomerById = useCallback((id: string) => customerService.findById(customers, id), [customers]);
  const getCustomerInteractions = useCallback((customerId: string) => customerService.getInteractions(interactions, customerId), [interactions]);
  const getCustomerFeedback = useCallback((customerId: string) => customerService.getFeedback(feedback, customerId), [feedback]);

  const addCustomer = useCallback(
    async (customer: Omit<Customer, "id" | "createdAt" | "lastActivityAt"> & { password?: string }) => {
      const created = await customersApi.createCustomer(customer as CustomerWritePayload);
      setCustomers((prev) => [...prev, created]);
      return created;
    },
    []
  );

  const updateCustomer = useCallback(async (id: string, updates: CustomerWritePayload) => {
    const updated = await customersApi.updateCustomer(id, updates);
    setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  const deleteCustomer = useCallback(async (id: string) => {
    await customersApi.deleteCustomer(id);
    setCustomers((prev) => customerService.remove(prev, id));
    setInteractions((prev) => prev.filter((i) => i.customerId !== id));
    setFeedback((prev) => prev.filter((f) => f.customerId !== id));
  }, []);

  const addInteraction = useCallback((interaction: Omit<CustomerInteraction, "id">) => {
    const newInteraction = customerService.createInteraction(interaction);
    setInteractions((prev) => [...prev, newInteraction]);
    return newInteraction;
  }, []);

  const resolveInteraction = useCallback((id: string) => {
    setInteractions((prev) => customerService.resolveInteraction(prev, id));
  }, []);

  const addFeedback = useCallback((fb: Omit<CustomerFeedback, "id">) => {
    const newFeedback = customerService.createFeedback(fb);
    setFeedback((prev) => [...prev, newFeedback]);
    const avgRating = customerService.calculateAverageRating([...feedback, newFeedback], fb.customerId);
    setCustomers((prev) => customerService.update(prev, fb.customerId, { averageRating: avgRating }));
    return newFeedback;
  }, [feedback]);

  const respondToFeedback = useCallback((id: string, response: string) => {
    setFeedback((prev) => customerService.respondToFeedback(prev, id, response));
  }, []);

  const getCustomersBySegment = useCallback((segment: CustomerSegment) => customerService.filterBySegment(customers, segment), [customers]);
  const getSegmentStats = useCallback(() => customerService.getSegmentStats(customers), [customers]);
  const getSatisfactionStats = useCallback(() => customerService.getSatisfactionStats(feedback), [feedback]);
  const searchCustomers = useCallback((query: string) => customerService.search(customers, query), [customers]);

  return {
    customers, interactions, feedback,
    getCustomerById, getCustomerInteractions, getCustomerFeedback,
    addCustomer, updateCustomer, deleteCustomer,
    addInteraction, resolveInteraction,
    addFeedback, respondToFeedback,
    getCustomersBySegment, getSegmentStats, getSatisfactionStats, searchCustomers,
  };
};
