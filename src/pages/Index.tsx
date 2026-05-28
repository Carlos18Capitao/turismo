import { Package, Plane, Hotel, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ProductsTable } from "@/components/dashboard/ProductsTable";
import { IntegrationsPanel } from "@/components/dashboard/IntegrationsPanel";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { useProducts } from "@/hooks/useProducts";
import { apiFetch } from "@/lib/apiClient";
import { Booking } from "@/types/booking";
import { Product } from "@/types/product";

type KpisResponse = {
  kpis?: {
    totalBookings?: number;
    totalRevenue?: number;
    totalProducts?: number;
    totalCustomers?: number;
  };
};

type BookingsResponse = {
  data?: Booking[];
};

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const startOfWeek = (date: Date) => {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return startOfDay(addDays(date, diff));
};

const isWithinRange = (value: Date, start: Date, end: Date) =>
  value.getTime() >= start.getTime() && value.getTime() < end.getTime();

const toDate = (value: Date | string) => new Date(value);

const formatPercentDelta = (current: number, previous: number, suffix: string) => {
  if (previous === 0) {
    if (current === 0) return `0% ${suffix}`;
    return `+100% ${suffix}`;
  }

  const delta = ((current - previous) / previous) * 100;
  const rounded = Math.round(delta * 10) / 10;

  if (rounded === 0) return `0% ${suffix}`;
  return `${rounded > 0 ? "+" : ""}${rounded.toLocaleString("pt-PT")} % ${suffix}`;
};

const formatCountLabel = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

const Index = () => {
  const { products } = useProducts();
  const [kpis, setKpis] = useState<KpisResponse["kpis"] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiFetch<KpisResponse>("/reports/kpis");
        if (!cancelled) {
          setKpis(res.kpis ?? null);
        }
      } catch {
        if (!cancelled) {
          setKpis(null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiFetch<BookingsResponse>("/bookings?page=1&perPage=500");
        if (!cancelled) {
          setBookings(res.data ?? []);
        }
      } catch {
        if (!cancelled) {
          setBookings([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrowStart = addDays(todayStart, 1);
  const currentMonthStart = startOfMonth(now);
  const previousMonthStart = startOfMonth(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const currentWeekStart = startOfWeek(now);
  const previousWeekStart = addDays(currentWeekStart, -7);

  const activeFlights = useMemo(
    () => products.filter((product) => product.type === "flight" && product.status === "active").length,
    [products]
  );
  const activeHotels = useMemo(
    () => products.filter((product) => product.type === "hotel" && product.status === "active").length,
    [products]
  );
  const dashboardMetrics = useMemo(() => {
    const currentMonthProducts = products.filter((product) =>
      isWithinRange(toDate(product.createdAt), currentMonthStart, tomorrowStart)
    ).length;
    const previousMonthProducts = products.filter((product) =>
      isWithinRange(toDate(product.createdAt), previousMonthStart, currentMonthStart)
    ).length;

    const activeFlightProducts = products.filter(
      (product) => product.type === "flight" && product.status === "active"
    );
    const newFlightsToday = activeFlightProducts.filter((product) =>
      isWithinRange(toDate(product.createdAt), todayStart, tomorrowStart)
    ).length;

    const hotelProducts = products.filter((product) => product.type === "hotel");
    const activeHotelsCount = hotelProducts.filter((product) => product.status === "active").length;
    const pendingHotelsCount = hotelProducts.filter((product) => product.status !== "active").length;

    const hotelInventoryRemaining = hotelProducts
      .filter((product) => product.status === "active")
      .reduce((sum: number, product: Product) => sum + Math.max(Number(product.availability ?? 0), 0), 0);

    const hotelBookings = bookings.filter((booking) => booking.productType === "hotel");
    const occupiedHotelUnits = hotelBookings
      .filter((booking) => booking.status === "confirmed" || booking.status === "completed")
      .reduce((sum, booking) => sum + Math.max(Number(booking.quantity ?? 0), 0), 0);

    const occupancyRateRaw =
      occupiedHotelUnits + hotelInventoryRemaining === 0
        ? 0
        : (occupiedHotelUnits / (occupiedHotelUnits + hotelInventoryRemaining)) * 100;

    const currentWeekHotelUnits = hotelBookings
      .filter(
        (booking) =>
          (booking.status === "confirmed" || booking.status === "completed") &&
          isWithinRange(toDate(booking.createdAt), currentWeekStart, tomorrowStart)
      )
      .reduce((sum, booking) => sum + Math.max(Number(booking.quantity ?? 0), 0), 0);

    const previousWeekHotelUnits = hotelBookings
      .filter(
        (booking) =>
          (booking.status === "confirmed" || booking.status === "completed") &&
          isWithinRange(toDate(booking.createdAt), previousWeekStart, currentWeekStart)
      )
      .reduce((sum, booking) => sum + Math.max(Number(booking.quantity ?? 0), 0), 0);

    return {
      totalServicesChange: formatPercentDelta(currentMonthProducts, previousMonthProducts, "vs. mês anterior"),
      newFlightsTodayLabel: `${formatCountLabel(newFlightsToday, "novo hoje", "novos hoje")}`,
      pendingHotelsLabel: `${formatCountLabel(pendingHotelsCount, "pendente", "pendentes")}`,
      activeHotelsCount,
      occupancyRate: Math.round(occupancyRateRaw),
      occupancyDelta: formatPercentDelta(currentWeekHotelUnits, previousWeekHotelUnits, "vs. semana anterior"),
    };
  }, [
    bookings,
    currentMonthStart,
    currentWeekStart,
    previousMonthStart,
    previousWeekStart,
    products,
    todayStart,
    tomorrowStart,
  ]);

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
                Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Visão geral do seu inventário turístico
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="Total de Serviços"
                value={kpis?.totalProducts ?? products.length}
                change={dashboardMetrics.totalServicesChange}
                changeType={dashboardMetrics.totalServicesChange.startsWith("-") ? "negative" : "positive"}
                icon={Package}
                iconColor="primary"
              />
              <StatsCard
                title="Voos Ativos"
                value={activeFlights}
                change={dashboardMetrics.newFlightsTodayLabel}
                changeType="neutral"
                icon={Plane}
                iconColor="accent"
              />
              <StatsCard
                title="Hotéis Parceiros"
                value={dashboardMetrics.activeHotelsCount}
                change={dashboardMetrics.pendingHotelsLabel}
                changeType="neutral"
                icon={Hotel}
                iconColor="success"
              />
              <StatsCard
                title="Taxa de Ocupação"
                value={`${dashboardMetrics.occupancyRate}%`}
                change={dashboardMetrics.occupancyDelta}
                changeType={dashboardMetrics.occupancyDelta.startsWith("-") ? "negative" : "positive"}
                icon={TrendingUp}
                iconColor="warning"
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Products Table */}
              <div className="lg:col-span-2">
                <ProductsTable />
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <QuickActions />
                {/* <IntegrationsPanel /> */}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
