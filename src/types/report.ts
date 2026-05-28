export type ReportType = 'sales' | 'inventory' | 'customers' | 'campaigns' | 'financial';
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
export type ExportFormat = 'pdf' | 'excel';

export interface ReportFilter {
  period: ReportPeriod;
  startDate?: Date;
  endDate?: Date;
  category?: string;
  supplier?: string;
}

export interface KPIData {
  id: string;
  title: string;
  value: number;
  previousValue: number;
  unit: 'currency' | 'percentage' | 'number';
  trend: 'up' | 'down' | 'stable';
  changePercentage: number;
}

export interface SalesReport {
  totalSales: number;
  totalBookings: number;
  averageTicket: number;
  topProducts: { name: string; sales: number; revenue: number }[];
  salesByCategory: { category: string; amount: number }[];
  salesByMonth: { month: string; sales: number; bookings: number }[];
}

export interface InventoryReport {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  productsByCategory: { category: string; count: number }[];
  productsByStatus: { status: string; count: number }[];
  topPerformers: { name: string; bookings: number; revenue: number }[];
}

export interface CustomerReport {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customersBySegment: { segment: string; count: number }[];
  satisfactionScore: number;
  topSpenders: { name: string; totalSpent: number; bookings: number }[];
}

export interface CampaignReport {
  activeCampaigns: number;
  totalReach: number;
  conversionRate: number;
  campaignPerformance: { name: string; reach: number; conversions: number; roi: number }[];
  channelPerformance: { channel: string; reach: number; conversions: number }[];
}

export interface DashboardWidget {
  id: string;
  type: 'kpi' | 'chart' | 'table' | 'list';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: Record<string, unknown>;
  visible: boolean;
}

export interface DashboardConfig {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  createdAt: Date;
  updatedAt: Date;
}
