import type { Product } from "@/types/product";

/** True when the catalog row is a roteiro público criado pelo utilizador indicado. */
export function isOwnPublicTrip(product: Product, userId: string | null | undefined): boolean {
  if (!product.fromPublicTrip || !product.publicTripCreatorUserId || !userId) return false;
  return product.publicTripCreatorUserId === userId;
}
