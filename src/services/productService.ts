import { Product } from "@/types/product";

export const productService = {
  create(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Product {
    return {
      ...product,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  },

  update(products: Product[], id: string, updates: Partial<Product>): Product[] {
    return products.map((p) =>
      p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
    );
  },

  remove(products: Product[], id: string): Product[] {
    return products.filter((p) => p.id !== id);
  },

  findById(products: Product[], id: string): Product | undefined {
    return products.find((p) => p.id === id);
  },
};
