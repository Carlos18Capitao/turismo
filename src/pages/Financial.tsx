import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { FinancialSummaryCards } from '@/components/financial/FinancialSummaryCards';
import { InvoicesTable } from '@/components/financial/InvoicesTable';
import { CommissionsTable } from '@/components/financial/CommissionsTable';
import { TransactionsTable } from '@/components/financial/TransactionsTable';
import { CashFlowChart } from '@/components/financial/CashFlowChart';
import { ExpensesPieChart } from '@/components/financial/ExpensesPieChart';
import { useFinancial } from '@/hooks/useFinancial';
import { FileText, Users, Receipt, BarChart3 } from 'lucide-react';

const Financial = () => {
  const {
    transactions,
    invoices,
    commissions,
    cashFlow,
    summary,
    markInvoiceAsPaid,
    updateInvoiceStatus,
    approveCommission,
    payCommission,
    getExpensesByCategory,
  } = useFinancial();

  const expensesByCategory = getExpensesByCategory();

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Title */}
            <div className="animate-fade-in">
              <h1 className="font-display text-2xl font-bold text-foreground">
                Gestão Financeira
              </h1>
              <p className="text-muted-foreground mt-1">
                Faturação, comissões e relatórios financeiros
              </p>
            </div>

            {/* Summary Cards */}
            <FinancialSummaryCards summary={summary} />

            {/* Tabs */}
            <Tabs defaultValue="invoices" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
                <TabsTrigger value="invoices" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Faturas</span>
                </TabsTrigger>
                <TabsTrigger value="commissions" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Comissões</span>
                </TabsTrigger>
                <TabsTrigger value="transactions" className="flex items-center gap-2">
                  <Receipt className="w-4 h-4" />
                  <span className="hidden sm:inline">Movimentos</span>
                </TabsTrigger>
                <TabsTrigger value="reports" className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="hidden sm:inline">Relatórios</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="invoices">
                <InvoicesTable 
                  invoices={invoices} 
                  onMarkAsPaid={markInvoiceAsPaid}
                  onUpdateStatus={updateInvoiceStatus}
                />
              </TabsContent>

              <TabsContent value="commissions">
                <CommissionsTable 
                  commissions={commissions}
                  onApprove={approveCommission}
                  onPay={payCommission}
                />
              </TabsContent>

              <TabsContent value="transactions">
                <TransactionsTable transactions={transactions} />
              </TabsContent>

              <TabsContent value="reports" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CashFlowChart data={cashFlow} />
                  <ExpensesPieChart data={expensesByCategory} />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Financial;
