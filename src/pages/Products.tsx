import { useState } from "react";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Search, Filter, MoreHorizontal, Eye, Edit, Trash2, Check, X, ImageIcon } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProductFormDialog } from "@/components/products/ProductFormDialog";
import { ProductDetailsDialog } from "@/components/products/ProductDetailsDialog";
import { DeleteProductDialog } from "@/components/products/DeleteProductDialog";
import { useProducts } from "@/hooks/useProducts";
import { Product, ProductType, typeLabels, typeColors, statusConfig } from "@/types/product";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const requestedType = searchParams.get("type");
  const requestedAction = searchParams.get("action");
  const initialType =
    requestedType && Object.keys(typeLabels).includes(requestedType)
      ? (requestedType as ProductType)
      : "package";
  
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ProductType | "all">(initialType);
  const [statusFilter, setStatusFilter] = useState<Product["status"] | "all">("all");
  
  const [formOpen, setFormOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (requestedAction === "create") {
      setTypeFilter("all");
      return;
    }

    if (requestedType && Object.keys(typeLabels).includes(requestedType)) {
      setTypeFilter(requestedType as ProductType);
    } else {
      setTypeFilter("all");
    }
  }, [requestedAction, requestedType]);

  useEffect(() => {
    if (requestedAction !== "create") return;

    setSelectedProduct(null);
    setFormOpen(true);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("action");
    nextParams.delete("type");
    setSearchParams(nextParams, { replace: true });
  }, [requestedAction, searchParams, setSearchParams]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || product.type === typeFilter;
    const matchesStatus = statusFilter === "all" || product.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleCreate = () => {
    setSelectedProduct(null);
    setFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setFormOpen(true);
  };

  const handleView = (product: Product) => {
    setSelectedProduct(product);
    setDetailsOpen(true);
  };

  const handleDeleteClick = (product: Product) => {
    setSelectedProduct(product);
    setDeleteOpen(true);
  };

  const openFromMenu = (next: "view" | "edit" | "delete", product: Product) => {
    setSelectedProduct(product);
    // Avoid focus/click conflicts between Radix DropdownMenu and Dialog
    requestAnimationFrame(() => {
      if (next === "view") setDetailsOpen(true);
      if (next === "edit") setFormOpen(true);
      if (next === "delete") setDeleteOpen(true);
    });
  };

  const handleDeleteConfirm = () => {
    if (selectedProduct) {
      deleteProduct(selectedProduct.id);
      setDeleteOpen(false);
      setSelectedProduct(null);
    }
  };

  const handleFormSubmit = (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    if (selectedProduct) {
      updateProduct(selectedProduct.id, data);
    } else {
      addProduct(data);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between animate-fade-in">
              <div>
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Serviços
                </h1>
                <p className="text-muted-foreground mt-1">
                  Gerencie todos os seus serviços turísticos
                </p>
              </div>
              <Button onClick={handleCreate} className="gap-2">
                <Plus className="w-4 h-4" />
                Novo Serviço
              </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 animate-slide-up">
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar serviços..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as ProductType | "all")}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Tipos</SelectItem>
                  {(Object.keys(typeLabels) as ProductType[]).map((type) => (
                    <SelectItem key={type} value={type}>{typeLabels[type]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as Product["status"] | "all")}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Estados</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Services Table */}
            <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden animate-slide-up">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Serviço
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Tipo
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Preço
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Disponibilidade
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Estado
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Fornecedor
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Variantes
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {product.coverImage ? (
                              <img
                                src={product.coverImage}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-muted-foreground" />
                              </div>
                            )}
                            <div>
                              <span className="font-medium text-foreground">{product.name}</span>
                              <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn("inline-flex px-2.5 py-1 rounded-md text-xs font-medium", typeColors[product.type])}>
                            {typeLabels[product.type]}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-semibold text-foreground">{formatCurrency(product.price)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {product.availability > 0 ? (
                              <>
                                <Check className="w-4 h-4 text-success" />
                                <span className="text-foreground">{product.availability} unid.</span>
                              </>
                            ) : (
                              <>
                                <X className="w-4 h-4 text-destructive" />
                                <span className="text-muted-foreground">Esgotado</span>
                              </>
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
                        <td className="px-6 py-4">
                          <span className="text-sm text-muted-foreground">
                            {product.type === "package" && product.packageDetails?.activityIds?.length
                              ? `${product.packageDetails.activityIds.length} atividade(s)`
                              : product.variants.length > 0 ? `${product.variants.length} variantes` : "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="gap-2"
                                onSelect={() => openFromMenu("view", product)}
                              >
                                <Eye className="w-4 h-4" /> Ver Detalhes
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2"
                                onSelect={() => openFromMenu("edit", product)}
                              >
                                <Edit className="w-4 h-4" /> Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2 text-destructive"
                                onSelect={() => openFromMenu("delete", product)}
                              >
                                <Trash2 className="w-4 h-4" /> Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}

                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                          Nenhum serviço encontrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Dialogs */}
      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={selectedProduct}
        onSubmit={handleFormSubmit}
        allProducts={products}
        initialType={initialType}
      />

      <ProductDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        product={selectedProduct}
        allProducts={products}
      />

      <DeleteProductDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        product={selectedProduct}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default Products;
