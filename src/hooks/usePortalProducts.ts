import { useEffect, useMemo, useState } from "react";

import type { Product } from "@/types/product";
import { apiFetch } from "@/lib/apiClient";
import { mapPublicTripToPortalProduct } from "@/lib/mapPublicTripToPortalProduct";
import { isProductVisibleInBookingEngine } from "@/lib/portalCatalogFilters";
import { useCatalogBookingNowMs } from "@/hooks/useCatalogBookingNowMs";

type PaginatedResponse<T> = {
  data: T[];
  meta?: unknown;
};

export const usePortalProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [productsRes, tripsRes] = await Promise.all([
          apiFetch<PaginatedResponse<Product>>("/public/products?page=1&perPage=200"),
          apiFetch<PaginatedResponse<Record<string, unknown>>>("/public/trips?page=1&perPage=200").catch(
            () => ({ data: [] as Record<string, unknown>[] })
          ),
        ]);

        const catalogProducts = productsRes.data ?? [];
        const tripRows = tripsRes.data ?? [];
        const tripAsProducts = tripRows.map((row) => mapPublicTripToPortalProduct(row));

        const merged = [...tripAsProducts, ...catalogProducts];
        /** Lista completa; período / expiração reavaliados no render com `nowMs`. */
        setProducts(merged);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const nowMs = useCatalogBookingNowMs();
  const visibleProducts = useMemo(
    () => products.filter((p) => isProductVisibleInBookingEngine(p, nowMs)),
    [products, nowMs]
  );

  return { products: visibleProducts, isLoading };
};
