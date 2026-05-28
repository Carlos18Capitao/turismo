import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { KPIDashboard } from '@/components/reports/KPIDashboard';
import { SalesChart } from '@/components/reports/SalesChart';
import { CategoryPieChart } from '@/components/reports/CategoryPieChart';
import { TopProductsTable } from '@/components/reports/TopProductsTable';
import { CampaignPerformanceChart } from '@/components/reports/CampaignPerformanceChart';
import { ReportExportButtons } from '@/components/reports/ReportExportButtons';
import { CustomerStatsCards } from '@/components/reports/CustomerStatsCards';
import { TopSpendersTable } from '@/components/reports/TopSpendersTable';
import { useReports } from '@/hooks/useReports';
import { BarChart3, ShoppingCart, Package, Users, Megaphone, CalendarDays } from 'lucide-react';
import { ReportPeriod } from '@/types/report';

const Reports = () => {
  const {
    filter,
    setFilter,
    filteredKPIs,
    salesReport,
    inventoryReport,
    customerReport,
    campaignReport,
    periodLabels,
    exportSalesReport,
    exportInventoryReport,
    exportCustomerReport,
    exportCampaignReport,
  } = useReports();

  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 animate-fade-in">
              <div>
                <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
                  <BarChart3 className="w-7 h-7 text-primary" />
                  Relatórios e Análises
                </h1>
                <p className="text-muted-foreground mt-1">
                  Dashboards personalizáveis e relatórios detalhados
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-muted-foreground" />
                  <Select
                    value={filter.period}
                    onValueChange={(value) => setFilter({ ...filter, period: value as ReportPeriod })}
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder="Período" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(periodLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* KPI Dashboard */}
            <div className="animate-fade-in">
              <KPIDashboard kpis={filteredKPIs} />
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="animate-fade-in">
              <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
                <TabsTrigger value="overview" className="gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="hidden sm:inline">Vendas</span>
                </TabsTrigger>
                <TabsTrigger value="inventory" className="gap-2">
                  <Package className="w-4 h-4" />
                  <span className="hidden sm:inline">Inventário</span>
                </TabsTrigger>
                <TabsTrigger value="customers" className="gap-2">
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Clientes</span>
                </TabsTrigger>
                <TabsTrigger value="campaigns" className="gap-2">
                  <Megaphone className="w-4 h-4" />
                  <span className="hidden sm:inline">Campanhas</span>
                </TabsTrigger>
              </TabsList>

              {/* Sales Tab */}
              <TabsContent value="overview" className="space-y-6 mt-6">
                <div className="flex justify-end">
                  <ReportExportButtons
                    onExportPDF={() => exportSalesReport('pdf')}
                    onExportExcel={() => exportSalesReport('excel')}
                    label="Exportar Vendas"
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SalesChart data={salesReport.salesByMonth} />
                  <CategoryPieChart
                    title="Vendas por Categoria"
                    data={salesReport.salesByCategory}
                    valueKey="amount"
                    labelKey="category"
                    isCurrency
                  />
                </div>
                <TopProductsTable data={salesReport.topProducts} title="Top 5 Produtos" />
              </TabsContent>

              {/* Inventory Tab */}
              <TabsContent value="inventory" className="space-y-6 mt-6">
                <div className="flex justify-end">
                  <ReportExportButtons
                    onExportPDF={() => exportInventoryReport('pdf')}
                    onExportExcel={() => exportInventoryReport('excel')}
                    label="Exportar Inventário"
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CategoryPieChart
                    title="Produtos por Categoria"
                    data={inventoryReport.productsByCategory}
                    valueKey="count"
                    labelKey="category"
                  />
                  <CategoryPieChart
                    title="Produtos por Status"
                    data={inventoryReport.productsByStatus.map(s => ({ category: s.status, count: s.count }))}
                    valueKey="count"
                    labelKey="category"
                  />
                </div>
                <TopProductsTable data={inventoryReport.topPerformers} title="Top Produtos Performantes" />
              </TabsContent>

              {/* Customers Tab */}
              <TabsContent value="customers" className="space-y-6 mt-6">
                <div className="flex justify-end">
                  <ReportExportButtons
                    onExportPDF={() => exportCustomerReport('pdf')}
                    onExportExcel={() => exportCustomerReport('excel')}
                    label="Exportar Clientes"
                  />
                </div>
                <CustomerStatsCards data={customerReport} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CategoryPieChart
                    title="Clientes por Segmento"
                    data={customerReport.customersBySegment}
                    valueKey="count"
                    labelKey="segment"
                  />
                  <TopSpendersTable data={customerReport.topSpenders} />
                </div>
              </TabsContent>

              {/* Campaigns Tab */}
              <TabsContent value="campaigns" className="space-y-6 mt-6">
                <div className="flex justify-end">
                  <ReportExportButtons
                    onExportPDF={() => exportCampaignReport('pdf')}
                    onExportExcel={() => exportCampaignReport('excel')}
                    label="Exportar Campanhas"
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CampaignPerformanceChart data={campaignReport.campaignPerformance} />
                  <CategoryPieChart
                    title="Performance por Canal"
                    data={campaignReport.channelPerformance}
                    valueKey="reach"
                    labelKey="channel"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Reports;
