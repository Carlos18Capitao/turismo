import { apiFetch } from "@/lib/apiClient";
import type { User } from "@/types/user";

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

function normalizeUser(raw: any): User {
  const roles = Array.isArray(raw?.roles) ? raw.roles : [];
  const roleId = String(raw?.roleId ?? roles?.[0]?.id ?? "");
  const roleNames = roles
    .map((r: any) => String(r?.name ?? "").toLowerCase())
    .filter(Boolean);

  return {
    id: String(raw.id),
    email: String(raw.email ?? ""),
    name: String(raw.name ?? ""),
    avatar: raw.avatar ?? undefined,
    roleId,
    roleNames: roleNames.length ? roleNames : undefined,
    status: (raw.status ?? "active") as User["status"],
    phone: raw.phone ?? undefined,
    department: raw.department ?? undefined,
    lastLogin: raw.lastLoginAt ? toDate(raw.lastLoginAt) : raw.lastLogin ? toDate(raw.lastLogin) : undefined,
    createdAt: toDate(raw.createdAt),
    updatedAt: toDate(raw.updatedAt),
  };
}

export async function listUsers(params?: { q?: string; page?: number; perPage?: number }) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.perPage) qs.set("perPage", String(params.perPage));

  const path = `/users${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await apiFetch<Paginator<any>>(path, { method: "GET" });
  const data = Array.isArray((res as any)?.data) ? (res as any).data : [];
  return data.map(normalizeUser);
}

export async function createUser(payload: {
  name: string;
  email: string;
  phone?: string;
  department?: string;
  roleId: string;
  status: User["status"];
}) {
  const res = await apiFetch<any>("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeUser(res);
}

export async function updateUser(
  id: string,
  payload: Partial<{
    name: string;
    email: string;
    phone: string;
    department: string;
    roleId: string;
    status: User["status"];
  }>
) {
  const res = await apiFetch<any>(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeUser(res);
}

export async function deleteUser(id: string) {
  await apiFetch<void>(`/users/${id}`, { method: "DELETE" });
}

