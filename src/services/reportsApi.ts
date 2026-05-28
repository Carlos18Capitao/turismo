import { apiFetch, API_BASE_URL, getAccessToken } from "@/lib/apiClient";
import type { CampaignReport, CustomerReport, KPIData, SalesReport, InventoryReport, ExportFormat, ReportPeriod } from "@/types/report";

function qs(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export async function fetchKpis(params: { period: ReportPeriod; from?: string; to?: string }) {
  const res = await apiFetch<{ kpis: KPIData[] }>(
    `/reports/kpis${qs({ period: params.period, from: params.from, to: params.to })}`,
    { method: "GET" }
  );
  return Array.isArray((res as any)?.kpis) ? (res as any).kpis : [];
}

export async function fetchSalesReport(params: { period: ReportPeriod; from?: string; to?: string }) {
  return await apiFetch<SalesReport>(
    `/reports/sales${qs({ period: params.period, from: params.from, to: params.to })}`,
    { method: "GET" }
  );
}

export async function fetchInventoryReport(params: { period: ReportPeriod; from?: string; to?: string }) {
  return await apiFetch<InventoryReport>(
    `/reports/inventory${qs({ period: params.period, from: params.from, to: params.to })}`,
    { method: "GET" }
  );
}

export async function fetchCustomerReport(params: { period: ReportPeriod; from?: string; to?: string }) {
  return await apiFetch<CustomerReport>(
    `/reports/customers${qs({ period: params.period, from: params.from, to: params.to })}`,
    { method: "GET" }
  );
}

export async function fetchCampaignReport(params: { period: ReportPeriod; from?: string; to?: string }) {
  return await apiFetch<CampaignReport>(
    `/reports/campaigns${qs({ period: params.period, from: params.from, to: params.to })}`,
    { method: "GET" }
  );
}

export async function exportReport(params: {
  type: "kpis" | "sales" | "inventory" | "customers" | "campaigns";
  format: ExportFormat;
  period: ReportPeriod;
  from?: string;
  to?: string;
}) {
  const url = `${API_BASE_URL}/reports/${params.type}/export`;
  const token = getAccessToken();

  const res = await fetch(url, {
    method: "POST",
    headers: {
      accept: "*/*",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      "content-type": "application/json",
    },
    body: JSON.stringify({
      format: params.format,
      period: params.period,
      from: params.from,
      to: params.to,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Export failed (${res.status})`);
  }

  const blob = await res.blob();
  const ext = params.format === "excel" ? "xlsx" : "pdf";
  const filename = `${params.type}-${new Date().toISOString().slice(0, 10)}.${ext}`;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

