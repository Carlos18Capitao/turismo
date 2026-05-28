import type { PackageItineraryItem, Product } from "@/types/product";

/** Ordenação cronológica do itinerário estruturado do pacote. */
export function sortPackageItineraryChronologically(items: PackageItineraryItem[]): PackageItineraryItem[] {
  return [...items].sort((a, b) => a.dayNumber - b.dayNumber || a.order - b.order);
}

/** Datas de catálogo de uma atividade (produto tipo `activity`). */
export function activityCatalogDateRange(product: Product | undefined): { start: string | null; end: string | null } {
  if (!product || product.type !== "activity" || !product.activityDetails) return { start: null, end: null };
  const s = product.activityDetails.startDate.trim();
  const e = product.activityDetails.endDate.trim();
  if (!s || !e) return { start: null, end: null };
  return { start: s, end: e };
}

/**
 * Início do pacote = data de início da atividade da **primeira** entrada ordenada;
 * fim do pacote = data de fim da atividade da **última** entrada ordenada.
 */
export function derivePackageCatalogDateRange(
  packageItinerary: PackageItineraryItem[],
  allProducts: Product[]
): { startDate: string | null; endDate: string | null } {
  const sorted = sortPackageItineraryChronologically(packageItinerary);
  if (sorted.length === 0) return { startDate: null, endDate: null };

  const firstId = sorted[0].activityId;
  const lastId = sorted[sorted.length - 1].activityId;
  const firstAct = allProducts.find((p) => p.id === firstId);
  const lastAct = allProducts.find((p) => p.id === lastId);
  const r0 = activityCatalogDateRange(firstAct);
  const r1 = activityCatalogDateRange(lastAct);

  return {
    startDate: r0.start,
    endDate: r1.end,
  };
}
