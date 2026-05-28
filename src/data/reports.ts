import { KPIData, SalesReport, InventoryReport, CustomerReport, CampaignReport } from '@/types/report';

export const mockKPIs: KPIData[] = [
  {
    id: 'kpi-1',
    title: 'Receita Total',
    value: 458750,
    previousValue: 412500,
    unit: 'currency',
    trend: 'up',
    changePercentage: 11.2,
  },
  {
    id: 'kpi-2',
    title: 'Total de Reservas',
    value: 1284,
    previousValue: 1156,
    unit: 'number',
    trend: 'up',
    changePercentage: 11.1,
  },
  {
    id: 'kpi-3',
    title: 'Taxa de Conversão',
    value: 4.8,
    previousValue: 4.2,
    unit: 'percentage',
    trend: 'up',
    changePercentage: 14.3,
  },
  {
    id: 'kpi-4',
    title: 'Ticket Médio',
    value: 357,
    previousValue: 356,
    unit: 'currency',
    trend: 'stable',
    changePercentage: 0.3,
  },
  {
    id: 'kpi-5',
    title: 'Satisfação Cliente',
    value: 4.6,
    previousValue: 4.4,
    unit: 'number',
    trend: 'up',
    changePercentage: 4.5,
  },
  {
    id: 'kpi-6',
    title: 'Taxa de Ocupação',
    value: 78,
    previousValue: 72,
    unit: 'percentage',
    trend: 'up',
    changePercentage: 8.3,
  },
];

export const mockSalesReport: SalesReport = {
  totalSales: 458750,
  totalBookings: 1284,
  averageTicket: 357,
  topProducts: [
    { name: 'Pacote Lisboa Premium', sales: 156, revenue: 78000 },
    { name: 'Voo Porto-Paris', sales: 234, revenue: 46800 },
    { name: 'Hotel Cascais Resort', sales: 189, revenue: 56700 },
    { name: 'Tour Sintra Completo', sales: 312, revenue: 31200 },
    { name: 'Transfer Aeroporto VIP', sales: 445, revenue: 22250 },
  ],
  salesByCategory: [
    { category: 'Pacotes', amount: 156000 },
    { category: 'Voos', amount: 98500 },
    { category: 'Hotéis', amount: 112000 },
    { category: 'Atividades', amount: 58250 },
    { category: 'Transfers', amount: 34000 },
  ],
  salesByMonth: [
    { month: 'Jan', sales: 45000, bookings: 126 },
    { month: 'Fev', sales: 52000, bookings: 145 },
    { month: 'Mar', sales: 68000, bookings: 190 },
    { month: 'Abr', sales: 72500, bookings: 203 },
    { month: 'Mai', sales: 89000, bookings: 249 },
    { month: 'Jun', sales: 132250, bookings: 371 },
  ],
};

export const mockInventoryReport: InventoryReport = {
  totalProducts: 248,
  activeProducts: 215,
  lowStockProducts: 12,
  productsByCategory: [
    { category: 'Pacotes', count: 45 },
    { category: 'Voos', count: 86 },
    { category: 'Hotéis', count: 67 },
    { category: 'Atividades', count: 38 },
    { category: 'Transfers', count: 12 },
  ],
  productsByStatus: [
    { status: 'Ativo', count: 215 },
    { status: 'Inativo', count: 18 },
    { status: 'Rascunho', count: 15 },
  ],
  topPerformers: [
    { name: 'Pacote Lisboa Premium', bookings: 156, revenue: 78000 },
    { name: 'Voo Porto-Paris', bookings: 234, revenue: 46800 },
    { name: 'Hotel Cascais Resort', bookings: 189, revenue: 56700 },
    { name: 'Tour Sintra Completo', bookings: 312, revenue: 31200 },
    { name: 'Transfer Aeroporto VIP', bookings: 445, revenue: 22250 },
  ],
};

export const mockCustomerReport: CustomerReport = {
  totalCustomers: 3847,
  newCustomers: 486,
  returningCustomers: 892,
  customersBySegment: [
    { segment: 'VIP', count: 234 },
    { segment: 'Frequente', count: 678 },
    { segment: 'Regular', count: 1456 },
    { segment: 'Ocasional', count: 987 },
    { segment: 'Novo', count: 492 },
  ],
  satisfactionScore: 4.6,
  topSpenders: [
    { name: 'Maria Silva', totalSpent: 15680, bookings: 12 },
    { name: 'João Santos', totalSpent: 12450, bookings: 8 },
    { name: 'Ana Costa', totalSpent: 9870, bookings: 6 },
    { name: 'Pedro Oliveira', totalSpent: 8540, bookings: 7 },
    { name: 'Sofia Martins', totalSpent: 7230, bookings: 5 },
  ],
};

export const mockCampaignReport: CampaignReport = {
  activeCampaigns: 8,
  totalReach: 125000,
  conversionRate: 3.2,
  campaignPerformance: [
    { name: 'Verão 2024', reach: 45000, conversions: 1845, roi: 4.2 },
    { name: 'Black Friday', reach: 32000, conversions: 1280, roi: 5.8 },
    { name: 'Páscoa Lisboa', reach: 28000, conversions: 840, roi: 3.1 },
    { name: 'Newsletter Mensal', reach: 15000, conversions: 450, roi: 2.8 },
    { name: 'Remarketing', reach: 5000, conversions: 175, roi: 6.2 },
  ],
  channelPerformance: [
    { channel: 'Email', reach: 45000, conversions: 1350 },
    { channel: 'Facebook', reach: 38000, conversions: 1140 },
    { channel: 'Google Ads', reach: 25000, conversions: 875 },
    { channel: 'Instagram', reach: 12000, conversions: 360 },
    { channel: 'WhatsApp', reach: 5000, conversions: 200 },
  ],
};
