import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  Menu,
  Package,
  Plane,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { getPortalProductCoverUrl, onPortalProductCoverError } from "@/lib/portalProductMedia";
import { usePortalProducts } from "@/hooks/usePortalProducts";
import { useAuth } from "@/contexts/AuthContext";
import { isOwnPublicTrip } from "@/lib/publicTripBookingRules";
import {
  isActivityCatalogStarted,
  isProductBookableInBookingEngine,
} from "@/lib/portalCatalogFilters";
import { useCatalogBookingNowMs } from "@/hooks/useCatalogBookingNowMs";
import type { Product, ProductType } from "@/types/product";

const formatAkz = (value: number) =>
  `${Math.round(value).toLocaleString("pt-PT")} Akz`;

type ExploreFilter = "all" | ProductType;

const exploreLabel: Record<ExploreFilter, string> = {
  all: "Todos",
  package: "Pacote",
  activity: "Atividade",
  hotel: "Hotel",
  flight: "Voo",
  car: "Carro",
};

const exploreBadge: Record<ProductType, string> = {
  package: "Pacote",
  flight: "Voo",
  hotel: "Hotel",
  car: "Carro",
  activity: "Atividade",
};

function portalCatalogTypeLabel(p: Product): string {
  if (p.fromPublicTrip) return "Roteiro";
  return exploreBadge[p.type];
}

type PortalView = "home" | "explore" | "details";

function inferDaysFromName(name: string): number | null {
  const match = name.match(/(\d+)\s*dias?/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function productDurationDays(product: Product): number | null {
  if (product.type === "package" && product.packageDetails?.numberOfDays) return product.packageDetails.numberOfDays;
  return inferDaysFromName(product.name);
}

export default function Portal() {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated } = useAuth();
  const { products: portalProducts } = usePortalProducts();
  const catalogNowMs = useCatalogBookingNowMs();
  const [view, setView] = useState<PortalView>("home");
  const [previousView, setPreviousView] = useState<PortalView>("home");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [homeQuery, setHomeQuery] = useState("");
  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreFilter, setExploreFilter] = useState<ExploreFilter>("all");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const openExplore = (filter: ExploreFilter) => {
    setView("explore");
    setExploreFilter(filter);
    requestAnimationFrame(() => {
      document.getElementById("explorar")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const openDetails = (id: string) => {
    setPreviousView(view);
    setSelectedProductId(id);
    setView("details");
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  };

  const goBackFromDetails = () => {
    setView(previousView);
    setSelectedProductId(null);
  };

  const exploreResults = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    return portalProducts
      .filter((p) => (exploreFilter === "all" ? true : p.type === exploreFilter))
      .filter((p) => {
        if (!q) return true;
        const hay = `${p.name} ${p.description ?? ""} ${p.location?.name ?? ""}`.toLowerCase();
        return hay.includes(q);
      });
  }, [exploreFilter, exploreQuery, portalProducts]);

  const featuredProducts = useMemo(() => portalProducts.slice(0, 6), [portalProducts]);

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return portalProducts.find((p) => p.id === selectedProductId) ?? null;
  }, [portalProducts, selectedProductId]);

  const cannotReserveOwnPublicTrip =
    selectedProduct != null && isOwnPublicTrip(selectedProduct, currentUser?.id);

  const cannotReserveStartedActivity =
    selectedProduct != null && isActivityCatalogStarted(selectedProduct, catalogNowMs);

  const canReserveSelectedProduct =
    selectedProduct != null &&
    isProductBookableInBookingEngine(selectedProduct, catalogNowMs) &&
    !cannotReserveOwnPublicTrip;

  return (
    <div id="top" className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Link to="/portal" className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm">
              <Plane className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold text-foreground">Sistur</div>
              <div className="text-[11px] text-muted-foreground">Descubra Angola</div>
            </div>
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-8 text-sm lg:flex">
            <button
              type="button"
              onClick={() => {
                setView("home");
                setSelectedProductId(null);
                document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="font-medium text-foreground"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => {
                openExplore("all");
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              Explorar
            </button>
            <button
              type="button"
              onClick={() => {
                openExplore("package");
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              Pacotes
            </button>
            <button
              type="button"
              onClick={() => {
                openExplore("activity");
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              Atividades
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2 md:gap-4">
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Entrar
            </button>
            <Button
              onClick={() => navigate("/auth")}
              className="h-9 rounded-full bg-orange-500 px-3 text-white shadow-sm hover:bg-orange-600 md:px-4"
            >
              Criar conta
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 lg:hidden"
              aria-label="Abrir menu"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="right" className="flex w-full flex-col gap-6 md:max-w-sm">
            <SheetTitle className="text-left font-display text-lg">Menu</SheetTitle>
            <nav className="flex flex-col gap-1 text-sm">
              <button
                type="button"
                className="rounded-lg px-3 py-3 text-left font-medium text-foreground hover:bg-muted"
                onClick={() => {
                  setMobileNavOpen(false);
                  setView("home");
                  setSelectedProductId(null);
                  document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Início
              </button>
              <button
                type="button"
                className="rounded-lg px-3 py-3 text-left text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => {
                  setMobileNavOpen(false);
                  openExplore("all");
                }}
              >
                Explorar
              </button>
              <button
                type="button"
                className="rounded-lg px-3 py-3 text-left text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => {
                  setMobileNavOpen(false);
                  openExplore("package");
                }}
              >
                Pacotes
              </button>
              <button
                type="button"
                className="rounded-lg px-3 py-3 text-left text-muted-foreground hover:bg-muted hover:text-foreground"
                onClick={() => {
                  setMobileNavOpen(false);
                  openExplore("activity");
                }}
              >
                Atividades
              </button>
            </nav>
          </SheetContent>
        </Sheet>
      </header>

      {view === "home" && (
        <section className="bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-14">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto w-fit rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600">
                Portal
              </div>
              <h1 className="mt-10 font-display text-5xl font-extrabold tracking-tight text-foreground/10 md:text-6xl">
                Viagens que ficam para a vida.
              </h1>

              <div className="mt-10 flex justify-center">
                <div className="flex w-full max-w-2xl flex-col gap-2 rounded-xl border border-border bg-white p-3 shadow-sm md:flex-row md:items-center md:gap-3 md:p-2 md:py-2">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      value={homeQuery}
                      onChange={(e) => setHomeQuery(e.target.value)}
                      placeholder="Para onde quer viajar? ex: Luanda, Kalandula"
                      className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                  <Button
                    className="h-9 w-full shrink-0 rounded-full bg-orange-500 px-5 text-white hover:bg-orange-600 md:w-auto"
                    onClick={() => {
                      setExploreQuery(homeQuery);
                      openExplore("all");
                    }}
                  >
                    Pesquisar
                  </Button>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-border bg-white p-4 text-left shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <ShieldCheck className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Reserva segura</div>
                      <div className="text-xs text-muted-foreground">
                        Pagamentos protegidos e confirmação rápida
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-4 text-left shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Conhecimento local</div>
                      <div className="text-xs text-muted-foreground">
                        Sugestões por região e época do ano
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-white p-4 text-left shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Apoio dedicado</div>
                      <div className="text-xs text-muted-foreground">
                        Equipa pronta para ajudar a qualquer hora
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "explore" && (
      <section id="explorar" className="bg-muted/20 border-y border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Explorar serviços</h2>
            <p className="text-sm text-muted-foreground">
              Encontre a próxima experiência perfeita para si.
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-border/60 bg-background p-4 shadow-card">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={exploreQuery}
                  onChange={(e) => setExploreQuery(e.target.value)}
                  placeholder="Pesquisar por destino, nome..."
                  className="h-11 pl-9"
                />
              </div>
              <Button
                className="h-11 w-full shrink-0 bg-[#2563eb] hover:bg-[#1d4ed8] md:w-auto"
                onClick={() => {
                  // no-op: query is reactive, but keeps UX consistent with the screenshot
                }}
              >
                Pesquisar
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(exploreLabel) as ExploreFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setExploreFilter(key)}
                  className={cn(
                    "h-7 rounded-full border px-3 text-xs font-medium transition-colors",
                    exploreFilter === key
                      ? "border-transparent bg-[#2563eb] text-white"
                      : "border-border/60 bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {exploreLabel[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 text-xs text-muted-foreground">
            {exploreResults.length} resultados
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {exploreResults.map((p) => {
              const cover = getPortalProductCoverUrl(p);
              const days = productDurationDays(p);
              const rating = 4.8;

              return (
                <Card
                  key={p.id}
                  className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-card"
                >
                  <div className="relative">
                    <img
                      src={cover}
                      alt={p.name}
                      className="h-52 w-full object-cover"
                      loading="lazy"
                      onError={onPortalProductCoverError}
                    />
                    <div className="absolute left-3 top-3">
                      <Badge className="rounded-md bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground border border-border/50">
                        {portalCatalogTypeLabel(p)}
                      </Badge>
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-4">
                    <div className="truncate text-[15px] font-semibold leading-snug text-foreground">
                      {p.name}
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{p.location?.name ?? "—"}</span>
                    </div>

                    <div className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {p.description}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{days ? `${days} dias` : "—"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                        <Star className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
                        <span>{rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <div className="my-4 h-px w-full bg-border/70" />

                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <div className="text-xs text-muted-foreground">desde</div>
                        <div className="mt-1 text-xl font-bold tracking-tight text-foreground">
                          {formatAkz(p.price)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDetails(p.id)}
                        className="text-sm font-medium text-[#1d4ed8] underline-offset-4 hover:underline"
                      >
                        Ver detalhes →
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {view === "details" && selectedProduct && (
        <section className="bg-background">
          <div className="relative h-[260px] md:h-[320px]">
            <img
              src={getPortalProductCoverUrl(selectedProduct)}
              alt={selectedProduct.name}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={onPortalProductCoverError}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-transparent" />
            <div className="absolute left-0 top-0 w-full">
              <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-full bg-white/90 hover:bg-white"
                  onClick={goBackFromDetails}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar
                </Button>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
            <div className="relative z-10 -mt-14 grid gap-6 lg:-mt-20 lg:grid-cols-[1.65fr_1fr] lg:gap-8">
              <div className="space-y-5">
                <Card className="rounded-2xl border-border/60 shadow-card">
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge className="rounded-md bg-blue-500/10 text-blue-700 border border-blue-500/15">
                        {portalCatalogTypeLabel(selectedProduct)}
                      </Badge>
                      {cannotReserveStartedActivity && (
                        <Badge className="rounded-md bg-amber-500/10 text-amber-800 border border-amber-500/25 dark:text-amber-200">
                          Iniciada
                        </Badge>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {selectedProduct.location?.name ?? "—"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                        4.8
                      </span>
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                      {selectedProduct.name}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selectedProduct.description}
                    </p>

                    <div className="my-5 h-px w-full bg-border/70" />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background p-4">
                        <div className="h-9 w-9 rounded-xl bg-muted/60 flex items-center justify-center">
                          <Clock className="h-4.5 w-4.5 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold text-muted-foreground tracking-wider">
                            DURAÇÃO
                          </div>
                          <div className="text-sm font-semibold">
                            {productDurationDays(selectedProduct)
                              ? `${productDurationDays(selectedProduct)} dias`
                              : "—"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background p-4">
                        <div className="h-9 w-9 rounded-xl bg-muted/60 flex items-center justify-center">
                          <Users className="h-4.5 w-4.5 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold text-muted-foreground tracking-wider">
                            GRUPO
                          </div>
                          <div className="text-sm font-semibold">
                            {selectedProduct.groupMin && selectedProduct.groupMax
                              ? `${selectedProduct.groupMin}-${selectedProduct.groupMax} pax`
                              : "—"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background p-4">
                        <div className="h-9 w-9 rounded-xl bg-muted/60 flex items-center justify-center">
                          <Package className="h-4.5 w-4.5 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold text-muted-foreground tracking-wider">
                            DISPONIBILIDADE
                          </div>
                          <div className="text-sm font-semibold">
                            {Number.isFinite(Number(selectedProduct.availability))
                              ? `${selectedProduct.availability} lugares`
                              : "—"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border-border/60 shadow-card">
                  <div className="p-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <div className="text-sm font-semibold">O que está incluído</div>
                        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                          {(selectedProduct.inclusions ?? []).slice(0, 6).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-4 w-4 text-emerald-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="text-sm font-semibold">Não incluído</div>
                        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                          {(selectedProduct.exclusions ?? []).slice(0, 6).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <X className="mt-0.5 h-4 w-4 text-red-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="rounded-2xl border-border/60 shadow-card">
                  <div className="p-6">
                    <div className="text-sm font-semibold">Itinerário</div>
                    <div className="mt-4 space-y-3">
                      {(selectedProduct.itinerary ?? []).slice(0, 8).map((it) => (
                        <div key={`${it.day}-${it.title}`} className="flex gap-4">
                          <div className="w-12 shrink-0">
                            <div className="rounded-xl bg-blue-500/10 px-2 py-2 text-center">
                              <div className="text-[10px] font-semibold text-blue-700">DIA</div>
                              <div className="text-xs font-bold text-blue-700">{it.day}</div>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-foreground">{it.title}</div>
                            <div className="mt-0.5 text-sm text-muted-foreground">{it.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>

              <div className="lg:pt-2">
                <Card className="rounded-2xl border-border/60 shadow-card">
                  <div className="p-6">
                    <div className="text-xs text-muted-foreground">a partir de</div>
                    <div className="mt-1 text-2xl font-bold tracking-tight">
                      {formatAkz(selectedProduct.price)}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      Criança: {selectedProduct.childPrice ? formatAkz(selectedProduct.childPrice) : "—"}
                    </div>

                    <Button
                      className="mt-4 h-10 w-full rounded-full bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-60"
                      disabled={!canReserveSelectedProduct}
                      onClick={() => {
                        if (!isAuthenticated) {
                          navigate("/auth");
                          return;
                        }
                        navigate("/bookings");
                      }}
                    >
                      Reservar agora
                    </Button>
                    <div className="mt-2 text-center text-xs text-muted-foreground">
                      {cannotReserveOwnPublicTrip ? (
                        <span>Este roteiro foi criado por si — não é possível reservar o seu próprio plano.</span>
                      ) : cannotReserveStartedActivity ? (
                        <span>Esta atividade já começou — as reservas estão encerradas.</span>
                      ) : !isAuthenticated ? (
                        <span>Precisa de iniciar sessão para concluir a reserva.</span>
                      ) : (
                        <span>Será reencaminhado para o motor de reservas.</span>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-600" />
                        Confirmação imediata
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-600" />
                        Cancelamento flexível
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-600" />
                        Apoio dedicado
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "home" && (
      <section id="destaques" className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-4">
          <div>
            <div className="text-xs font-semibold tracking-wide text-muted-foreground">DESTAQUES</div>
            <h2 className="mt-1 font-display text-2xl font-bold">Experiências em destaque</h2>
          </div>
          <button
            type="button"
            onClick={() => openExplore("all")}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Ver tudo +
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((p) => {
            const cover = getPortalProductCoverUrl(p);
            const days = productDurationDays(p);
            const rating = 4.8;
            return (
              <Card
                key={p.id}
                className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-card"
              >
                <div className="relative">
                  <img
                    src={cover}
                    alt={p.name}
                    className="h-52 w-full object-cover"
                    loading="lazy"
                    onError={onPortalProductCoverError}
                  />
                  <div className="absolute left-3 top-3">
                    <Badge className="rounded-md bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground border border-border/50">
                      {portalCatalogTypeLabel(p)}
                    </Badge>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-4">
                  <div className="truncate text-[15px] font-semibold leading-snug text-foreground">
                    {p.name}
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate">{p.location?.name ?? "—"}</span>
                  </div>

                  <div className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{days ? `${days} dias` : "—"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                      <Star className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
                      <span>{rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="my-4 h-px w-full bg-border/70" />

                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="text-xs text-muted-foreground">desde</div>
                      <div className="mt-1 text-xl font-bold tracking-tight text-foreground">
                        {formatAkz(p.price)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetails(p.id)}
                      className="text-sm font-medium text-[#1d4ed8] underline-offset-4 hover:underline"
                    >
                      Ver detalhes →
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
      )}

      {view === "home" && (
        <section id="roteiros" className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
          <div className="rounded-3xl bg-[#1d4ed8] p-7 text-white shadow-card md:p-10">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wide text-white/80">PRONTO A COMEÇAR?</div>
              <h3 className="mt-1 font-display text-2xl font-bold">Roteiros prontos a viver</h3>
              <p className="mt-2 text-sm text-white/85">
                Escolha um roteiro, personalize com hotéis e atividades, e guarde tudo num só lugar.
              </p>
              <div className="mt-5">
                <Button
                  onClick={() => navigate("/auth")}
                  className="h-9 rounded-full bg-orange-500 px-4 text-white hover:bg-orange-600"
                >
                  Ver roteiros
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer id="contacto" className="bg-[#0b1220] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-sm">
                  <Plane className="h-5 w-5 text-white" />
                </div>
                <div className="leading-tight">
                  <div className="font-display text-sm font-bold">Sistur</div>
                  <div className="text-[11px] text-white/60">Descubra Angola</div>
                </div>
              </div>
              <p className="text-sm text-white/60">
                A sua porta de entrada para descobrir Angola. Pacotes, atividades e experiências autênticas.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="font-semibold text-white/90">EXPLORAR</div>
              <button type="button" onClick={() => openExplore("package")} className="block text-left text-white/60 hover:text-white">
                Pacotes
              </button>
              <button type="button" onClick={() => openExplore("activity")} className="block text-left text-white/60 hover:text-white">
                Atividades
              </button>
              <button type="button" onClick={() => openExplore("hotel")} className="block text-left text-white/60 hover:text-white">
                Hotéis
              </button>
              <button type="button" onClick={() => openExplore("flight")} className="block text-left text-white/60 hover:text-white">
                Voos
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="font-semibold text-white/90">CONTA</div>
              <button type="button" onClick={() => navigate("/auth")} className="block text-left text-white/60 hover:text-white">
                Entrar
              </button>
              <button type="button" onClick={() => navigate("/auth")} className="block text-left text-white/60 hover:text-white">
                Criar conta
              </button>
              <button type="button" onClick={() => navigate("/auth")} className="block text-left text-white/60 hover:text-white">
                Minhas reservas
              </button>
              <button type="button" onClick={() => navigate("/auth")} className="block text-left text-white/60 hover:text-white">
                Meu perfil
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="font-semibold text-white/90">CONTACTO</div>
              <div className="text-white/60">Luanda, Angola</div>
              <div className="text-white/60">info@sistur.ao</div>
              <div className="text-white/60">+244 900 000 000</div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
            <div>© {new Date().getFullYear()} Sistur — Gestão de Turismo. Todos os direitos reservados.</div>
            <div className="text-white/40">Feito com cuidado em Angola.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

