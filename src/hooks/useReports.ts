import { useEffect, useMemo, useState } from "react";
import { ReportFilter, KPIData, SalesReport, InventoryReport, CustomerReport, CampaignReport } from "@/types/report";
import { reportService } from "@/services/reportService";
import { exportReport, fetchCampaignReport, fetchCustomerReport, fetchInventoryReport, fetchKpis, fetchSalesReport } from "@/services/reportsApi";
import { toast } from "@/hooks/use-toast";

export const useReports = () => {
  const [filter, setFilter] = useState<ReportFilter>({ period: "monthly" });
  const [kpis, setKpis] = useState<KPIData[]>([]);
  const [salesReport, setSalesReport] = useState<SalesReport>({
    totalSales: 0,
    totalBookings: 0,
    averageTicket: 0,
    topProducts: [],
    salesByCategory: [],
    salesByMonth: [],
  });
  const [inventoryReport, setInventoryReport] = useState<InventoryReport>({
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    productsByCategory: [],
    productsByStatus: [],
    topPerformers: [],
  });
  const [customerReport, setCustomerReport] = useState<CustomerReport>({
    totalCustomers: 0,
    newCustomers: 0,
    returningCustomers: 0,
    customersBySegment: [],
    satisfactionScore: 0,
    topSpenders: [],
  });
  const [campaignReport, setCampaignReport] = useState<CampaignReport>({
    activeCampaigns: 0,
    totalReach: 0,
    conversionRate: 0,
    campaignPerformance: [],
    channelPerformance: [],
  });

  const periodLabels = reportService.periodLabels;
  const filteredKPIs = useMemo(() => kpis, [kpis]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const period = filter.period;
        const [k, s, i, c, camp] = await Promise.all([
          fetchKpis({ period }),
          fetchSalesReport({ period }),
          fetchInventoryReport({ period }),
          fetchCustomerReport({ period }),
          fetchCampaignReport({ period }),
        ]);
        if (cancelled) return;
        setKpis(k);
        setSalesReport(s);
        setInventoryReport(i);
        setCustomerReport(c);
        setCampaignReport(camp);
      } catch (err: any) {
        if (cancelled) return;
        toast({
          title: "Falha ao carregar relatórios",
          description: err?.message ?? "Tente novamente.",
          variant: "destructive",
        });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [filter.period]);

  const notify = (type: string) => {
    toast({ title: `${type} Gerado`, description: `O relatório foi exportado com sucesso.` });
  };

  const exportSalesReport = async (format: "pdf" | "excel") => {
    await exportReport({ type: "sales", format, period: filter.period });
    notify(format === "pdf" ? "PDF" : "Excel");
  };

  const exportInventoryReport = async (format: "pdf" | "excel") => {
    await exportReport({ type: "inventory", format, period: filter.period });
    notify(format === "pdf" ? "PDF" : "Excel");
  };

  const exportCustomerReport = async (format: "pdf" | "excel") => {
    await exportReport({ type: "customers", format, period: filter.period });
    notify(format === "pdf" ? "PDF" : "Excel");
  };

  const exportCampaignReport = async (format: "pdf" | "excel") => {
    await exportReport({ type: "campaigns", format, period: filter.period });
    notify(format === "pdf" ? "PDF" : "Excel");
  };

  return {
    filter, setFilter, filteredKPIs,
    salesReport, inventoryReport, customerReport, campaignReport,
    periodLabels,
    exportSalesReport, exportInventoryReport, exportCustomerReport, exportCampaignReport,
  };
};
