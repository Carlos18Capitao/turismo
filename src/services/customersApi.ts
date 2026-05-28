import { apiFetch } from "@/lib/apiClient";
import type { Customer, CustomerPreferences } from "@/types/customer";

type Paginator<T> = {
  data: T[];
  meta?: unknown;
};

const DEFAULT_PREFERENCES: CustomerPreferences = {
  preferredDestinations: [],
  preferredProductTypes: [],
  travelStyle: "budget",
  communicationPreference: "email",
  newsletter: true,
};

function toIsoString(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  // Luxon DateTime serialization from Adonis is typically a string already; this is a safe fallback.
  try {
    return new Date(value as any).toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function normalizeCustomer(raw: any): Customer {
  const preferences = (raw?.preferences && typeof raw.preferences === "object")
    ? ({ ...DEFAULT_PREFERENCES, ...raw.preferences } as CustomerPreferences)
    : DEFAULT_PREFERENCES;

  return {
    id: String(raw.id),
    firstName: String(raw.firstName ?? ""),
    lastName: String(raw.lastName ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    dateOfBirth: raw.dateOfBirth ?? undefined,
    nationality: raw.nationality ?? undefined,
    passportNumber: raw.passportNumber ?? undefined,
    address: raw.address ?? undefined,
    segment: (raw.segment ?? "new") as Customer["segment"],
    preferences,
    totalBookings: Number(raw.totalBookings ?? 0),
    totalSpent: Number(raw.totalSpent ?? 0),
    averageRating: Number(raw.averageRating ?? 0),
    loyaltyPoints: Number(raw.loyaltyPoints ?? 0),
    createdAt: toIsoString(raw.createdAt),
    lastActivityAt: toIsoString(raw.lastActivityAt),
    notes: raw.notes ?? undefined,
    userId: raw.userId != null ? String(raw.userId) : undefined,
  };
}

export async function listCustomers(params?: { q?: string; segment?: string; page?: number; perPage?: number }) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.segment) qs.set("segment", params.segment);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.perPage) qs.set("perPage", String(params.perPage));

  const path = `/customers${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await apiFetch<Paginator<any>>(path, { method: "GET" });
  const data = Array.isArray((res as any)?.data) ? (res as any).data : [];
  return data.map(normalizeCustomer);
}

export type CustomerWritePayload = Partial<Customer> & { password?: string };

export async function createCustomer(payload: CustomerWritePayload) {
  const res = await apiFetch<any>("/customers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeCustomer(res);
}

export async function updateCustomer(id: string, payload: CustomerWritePayload) {
  const res = await apiFetch<any>(`/customers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeCustomer(res);
}

export async function deleteCustomer(id: string) {
  await apiFetch<void>(`/customers/${id}`, { method: "DELETE" });
}

