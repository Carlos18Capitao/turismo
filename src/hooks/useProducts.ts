import { useCallback, useEffect, useState } from "react";
import { Product } from "@/types/product";
import { toast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/apiClient";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch<{ data: Product[] }>("/products?page=1&perPage=200");
        setProducts(res.data ?? []);
      } catch {
        // fallback: keep empty and let UI show "Nenhum serviço encontrado."
      }
    })();
  }, []);

  const addProduct = useCallback((product: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    return (async () => {
      const created = await apiFetch<Product>("/products", {
        method: "POST",
        body: JSON.stringify(product),
      });
      setProducts((prev) => [...prev, created]);
      toast({ title: "Serviço criado", description: `${created.name} foi adicionado com sucesso.` });
      return created;
    })();
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    return (async () => {
      const updated = await apiFetch<Product>(`/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      toast({ title: "Serviço atualizado", description: "As alterações foram guardadas." });
    })();
  }, []);

  const deleteProduct = useCallback((id: string) => {
    return (async () => {
      await apiFetch<void>(`/products/${id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast({ title: "Serviço eliminado", description: "O serviço foi removido do catálogo." });
    })();
  }, []);

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  return { products, addProduct, updateProduct, deleteProduct, getProductById };
};
