import { Customer, CustomerInteraction, CustomerFeedback, CustomerSegment } from "@/types/customer";

export const customerService = {
  // Customer CRUD
  create(customer: Omit<Customer, "id" | "createdAt" | "lastActivityAt">): Customer {
    return {
      ...customer,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
      lastActivityAt: new Date().toISOString().split("T")[0],
    };
  },

  update(customers: Customer[], id: string, updates: Partial<Customer>): Customer[] {
    return customers.map((c) =>
      c.id === id
        ? { ...c, ...updates, lastActivityAt: new Date().toISOString().split("T")[0] }
        : c
    );
  },

  remove(customers: Customer[], id: string): Customer[] {
    return customers.filter((c) => c.id !== id);
  },

  findById(customers: Customer[], id: string): Customer | undefined {
    return customers.find((c) => c.id === id);
  },

  search(customers: Customer[], query: string): Customer[] {
    const lowerQuery = query.toLowerCase();
    return customers.filter(
      (c) =>
        c.firstName.toLowerCase().includes(lowerQuery) ||
        c.lastName.toLowerCase().includes(lowerQuery) ||
        c.email.toLowerCase().includes(lowerQuery) ||
        c.phone.includes(query)
    );
  },

  filterBySegment(customers: Customer[], segment: CustomerSegment): Customer[] {
    return customers.filter((c) => c.segment === segment);
  },

  // Interactions
  createInteraction(interaction: Omit<CustomerInteraction, "id">): CustomerInteraction {
    return { ...interaction, id: `int-${Date.now()}` };
  },

  resolveInteraction(interactions: CustomerInteraction[], id: string): CustomerInteraction[] {
    return interactions.map((i) => (i.id === id ? { ...i, resolved: true } : i));
  },

  getInteractions(interactions: CustomerInteraction[], customerId: string): CustomerInteraction[] {
    return interactions.filter((i) => i.customerId === customerId);
  },

  // Feedback
  createFeedback(fb: Omit<CustomerFeedback, "id">): CustomerFeedback {
    return { ...fb, id: `fb-${Date.now()}` };
  },

  respondToFeedback(feedbackList: CustomerFeedback[], id: string, response: string): CustomerFeedback[] {
    return feedbackList.map((f) =>
      f.id === id
        ? { ...f, response, responseDate: new Date().toISOString().split("T")[0] }
        : f
    );
  },

  getFeedback(feedbackList: CustomerFeedback[], customerId: string): CustomerFeedback[] {
    return feedbackList.filter((f) => f.customerId === customerId);
  },

  calculateAverageRating(feedbackList: CustomerFeedback[], customerId: string): number {
    const customerFeedbacks = feedbackList.filter((f) => f.customerId === customerId);
    if (customerFeedbacks.length === 0) return 0;
    const avg = customerFeedbacks.reduce((acc, f) => acc + f.rating, 0) / customerFeedbacks.length;
    return Math.round(avg * 10) / 10;
  },

  // Stats
  getSegmentStats(customers: Customer[]): Record<CustomerSegment, number> {
    const stats: Record<CustomerSegment, number> = { vip: 0, frequent: 0, occasional: 0, new: 0, inactive: 0 };
    customers.forEach((c) => { stats[c.segment]++; });
    return stats;
  },

  getSatisfactionStats(feedbackList: CustomerFeedback[]) {
    const ratings = feedbackList.map((f) => f.rating);
    const total = ratings.length;
    if (total === 0) return { average: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
    const average = ratings.reduce((a, b) => a + b, 0) / total;
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratings.forEach((r) => { distribution[r as keyof typeof distribution]++; });
    return { average: Math.round(average * 10) / 10, distribution };
  },
};
