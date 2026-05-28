import type { SyntheticEvent } from "react";
import type { Product } from "@/types/product";

/**
 * Imagem padrão para catálogo do portal quando o produto não tem capa nem galeria.
 * Fonte: Unsplash (licença Unsplash) — paisagem de viagem.
 */
export const PORTAL_DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80";

function isUsableImageCandidate(u: string): boolean {
  const t = u.trim();
  if (!t) return false;
  const lower = t.toLowerCase();
  if (lower.includes("placeholder.svg")) return false;
  return true;
}

function firstNonEmptyUrl(urls: readonly (string | undefined)[]): string | undefined {
  for (const u of urls) {
    const t = u?.trim();
    if (t && isUsableImageCandidate(t)) return t;
  }
  return undefined;
}

export function getPortalProductCoverUrl(product: Pick<Product, "coverImage" | "images">): string {
  return (
    firstNonEmptyUrl([product.coverImage, ...(product.images ?? [])]) ??
    PORTAL_DEFAULT_PRODUCT_IMAGE
  );
}

/** Quando a capa falha a carregar (404, URL inválida, ficheiro em falta), usa a imagem padrão. */
export function onPortalProductCoverError(e: SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.portalCoverFallback === "1") return;
  img.dataset.portalCoverFallback = "1";
  img.src = PORTAL_DEFAULT_PRODUCT_IMAGE;
}
