import { MoreHorizontal, Eye, Edit, Trash2, Check, X } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useProducts } from "@/hooks/useProducts";
import { Product, statusConfig, typeColors, typeLabels } from "@/types/product";

export const ProductsTable = () => {
  const navigate = useNavigate();
  const { products } = useProducts();
  const recentProducts = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, 6),
    [products]
  );

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden animate-slide-up">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground">
              Serviços Recentes
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie o seu catálogo de serviços turísticos
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate("/products")}>
            Ver Todos
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Serviço</th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tipo</th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preço</th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Disponibilidade</th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Estado</th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fornecedor</th>
              <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {recentProducts.map((product: Product) => (
              <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4">
                  <span className="font-medium text-foreground">{product.name}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={cn("inline-flex px-2.5 py-1 rounded-md text-xs font-medium", typeColors[product.type])}>
                    {typeLabels[product.type]}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="font-semibold text-foreground">{product.price.toLocaleString()} Akz</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {product.availability > 0 ? (
                      <><Check className="w-4 h-4 text-success" /><span className="text-foreground">{product.availability} unid.</span></>
                    ) : (
                      <><X className="w-4 h-4 text-destructive" /><span className="text-muted-foreground">Esgotado</span></>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge variant="outline" className={cn("font-medium", statusConfig[product.status].className)}>
                    {statusConfig[product.status].label}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-muted-foreground">{product.supplier}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="gap-2"><Eye className="w-4 h-4" /> Ver Detalhes</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2"><Edit className="w-4 h-4" /> Editar</DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-destructive"><Trash2 className="w-4 h-4" /> Eliminar</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            {recentProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-sm text-muted-foreground">
                  Nenhum serviço persistido encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
