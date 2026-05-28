import { apiFetch } from "@/lib/apiClient";
import type { Supplier } from "@/types/supplier";

type Paginator<T> = {
  data: T[];
  meta?: unknown;
};

function toIsoString(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  try {
    return new Date(value as any).toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function normalizeSupplier(raw: any): Supplier {
  const address = (raw?.address && typeof raw.address === "object") ? raw.address : {};
  const contacts = Array.isArray(raw?.contacts) ? raw.contacts : [];
  const bankDetails =
    raw?.bankDetails && typeof raw.bankDetails === "object" ? raw.bankDetails : undefined;

  return {
    id: String(raw.id),
    name: String(raw.name ?? ""),
    type: (raw.type ?? "other") as Supplier["type"],
    taxId: String(raw.taxId ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    website: raw.website ?? undefined,
    address: {
      street: String(address.street ?? ""),
      city: String(address.city ?? ""),
      postalCode: String(address.postalCode ?? ""),
      country: String(address.country ?? "Portugal"),
    },
    contacts: contacts.map((c: any) => ({
      name: String(c?.name ?? ""),
      role: String(c?.role ?? ""),
      email: String(c?.email ?? ""),
      phone: String(c?.phone ?? ""),
    })),
    bankDetails: bankDetails
      ? {
          bankName: String((bankDetails as any).bankName ?? ""),
          iban: String((bankDetails as any).iban ?? ""),
          swift: String((bankDetails as any).swift ?? ""),
        }
      : undefined,
    rating: Number(raw.rating ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    notes: raw.notes ?? undefined,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
  };
}

export async function listSuppliers(params?: {
  q?: string;
  type?: string;
  isActive?: boolean;
  page?: number;
  perPage?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.type) qs.set("type", params.type);
  if (params?.isActive !== undefined) qs.set("isActive", String(params.isActive));
  if (params?.page) qs.set("page", String(params.page));
  if (params?.perPage) qs.set("perPage", String(params.perPage));

  const path = `/suppliers${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await apiFetch<Paginator<any>>(path, { method: "GET" });
  const data = Array.isArray((res as any)?.data) ? (res as any).data : [];
  return data.map(normalizeSupplier);
}

export async function createSupplier(payload: Partial<Supplier>) {
  const res = await apiFetch<any>("/suppliers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeSupplier(res);
}

export async function updateSupplier(id: string, payload: Partial<Supplier>) {
  const res = await apiFetch<any>(`/suppliers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeSupplier(res);
}

export async function deleteSupplier(id: string) {
  await apiFetch<void>(`/suppliers/${id}`, { method: "DELETE" });
}

