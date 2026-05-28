import { apiFetch } from "@/lib/apiClient";
import type { Role } from "@/types/user";

type Paginator<T> = {
  data: T[];
  meta?: unknown;
};

function toDate(value: unknown): Date {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (typeof value === "string") return new Date(value);
  try {
    return new Date(value as any);
  } catch {
    return new Date();
  }
}

function normalizeRole(raw: any): Role {
  return {
    id: String(raw.id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    color: String(raw.color ?? "#64748b"),
    permissions: Array.isArray(raw.permissions)
      ? raw.permissions.map((p: any) => String(p?.id ?? p))
      : [],
    isSystem: Boolean(raw.isSystem ?? false),
    createdAt: toDate(raw.createdAt),
    updatedAt: toDate(raw.updatedAt),
  };
}

export async function listRoles(params?: { q?: string; page?: number; perPage?: number }) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.perPage) qs.set("perPage", String(params.perPage));

  const path = `/roles${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await apiFetch<Paginator<any>>(path, { method: "GET" });
  const data = Array.isArray((res as any)?.data) ? (res as any).data : [];
  return data.map(normalizeRole);
}

