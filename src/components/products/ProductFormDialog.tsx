import { useState, useEffect, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, X, Upload, MapPin, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Product, ProductType, typeLabels, typeTabConfig, SeasonalPrice, PromotionalPrice, AvailabilityRule, FlightDetails, HotelDetails, ActivityDetails, CarDetails, PackageDetails, PackagePricingMode, PackageItineraryItem } from "@/types/product";
import { SeasonalPricingTab } from "./SeasonalPricingTab";
import { PromotionalPricingTab } from "./PromotionalPricingTab";
import { AvailabilityRulesTab } from "./AvailabilityRulesTab";
import { TypeSpecificFields } from "./TypeSpecificFields";
import { LocationPicker } from "./LocationPicker";
import { PackageActivitiesTab } from "./PackageActivitiesTab";
import { PackageItineraryTab } from "./PackageItineraryTab";
import { toast } from "@/hooks/use-toast";
import { derivePackageCatalogDateRange } from "@/lib/packageDateRange";
import { catalogDateTimeStringsAreValidOrder, coerceCatalogDateTimeForForm } from "@/lib/tripCalendarDate";

const productSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres").max(100),
  type: z.enum(["package", "flight", "hotel", "car", "activity"]),
  description: z.string().min(10, "Descrição deve ter pelo menos 10 caracteres").max(1000),
  price: z.coerce.number().min(0, "Preço deve ser positivo"),
  adultPrice: z.coerce.number().min(0).optional(),
  childPrice: z.coerce.number().min(0).optional(),
  availability: z.coerce.number().min(0, "Disponibilidade deve ser positiva"),
  status: z.enum(["active", "inactive", "draft"]),
  supplier: z.string().min(2, "Fornecedor é obrigatório"),
  groupMin: z.coerce.number().min(0).optional(),
  groupMax: z.coerce.number().min(0).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSubmit: (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => void;
  allProducts: Product[];
  initialType?: ProductType;
}

export const ProductFormDialog = ({
  open,
  onOpenChange,
  product,
  onSubmit,
  allProducts,
  initialType = "package",
}: ProductFormDialogProps) => {
  const isEditing = !!product;
  
  const [inclusions, setInclusions] = useState<string[]>([]);
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [variants, setVariants] = useState<{ id: string; name: string; priceModifier: number; availability: number; adultPrice?: number; childPrice?: number }[]>([]);
  const [itinerary, setItinerary] = useState<{ day: number; title: string; description: string }[]>([]);
  const [seasonalPrices, setSeasonalPrices] = useState<SeasonalPrice[]>([]);
  const [promotionalPrices, setPromotionalPrices] = useState<PromotionalPrice[]>([]);
  const [availabilityRules, setAvailabilityRules] = useState<AvailabilityRule[]>([]);
  const [coverImage, setCoverImage] = useState<string | undefined>();
  const [location, setLocation] = useState<{ lat: number; lng: number; name: string; address?: string } | undefined>();
  const [flightDetails, setFlightDetails] = useState<FlightDetails | undefined>();
  const [hotelDetails, setHotelDetails] = useState<HotelDetails | undefined>();
  const [activityDetails, setActivityDetails] = useState<ActivityDetails | undefined>();
  const [carDetails, setCarDetails] = useState<CarDetails | undefined>();
  const [packageDetails, setPackageDetails] = useState<PackageDetails | undefined>();
  const [packageActivityIds, setPackageActivityIds] = useState<string[]>([]);
  const [packagePricingMode, setPackagePricingMode] = useState<PackagePricingMode>("manual");
  const [packageItinerary, setPackageItinerary] = useState<PackageItineraryItem[]>([]);
  const [newInclusion, setNewInclusion] = useState("");
  const [newExclusion, setNewExclusion] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      type: initialType,
      description: "",
      price: 0,
      adultPrice: 0,
      childPrice: 0,
      availability: 0,
      status: "draft",
      supplier: "",
      groupMin: 0,
      groupMax: 0,
    },
  });

  const isSubmitting = form.formState.isSubmitting;
  const currentType = form.watch("type") as ProductType;

  useEffect(() => {
    if (product || currentType !== "activity") return;
    setActivityDetails((prev) =>
      prev ?? {
        meetingPoint: "",
        duration: "",
        difficultyLevel: "easy",
        startDate: "",
        endDate: "",
      }
    );
  }, [product, currentType]);

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        type: product.type,
        description: product.description,
        price: product.price,
        adultPrice: product.adultPrice || 0,
        childPrice: product.childPrice || 0,
        availability: product.availability,
        status: product.status,
        supplier: product.supplier,
        groupMin: product.groupMin || 0,
        groupMax: product.groupMax || 0,
      });
      setInclusions(product.inclusions || []);
      setExclusions(product.exclusions || []);
      setVariants(product.variants || []);
      setItinerary(product.itinerary || []);
      setSeasonalPrices(product.seasonalPrices || []);
      setPromotionalPrices(product.promotionalPrices || []);
      setAvailabilityRules(product.availabilityRules || []);
      setCoverImage(product.coverImage);
      setLocation(product.location);
      setFlightDetails(product.flightDetails);
      setHotelDetails(product.hotelDetails);
      setActivityDetails(
        product.activityDetails
          ? {
              ...product.activityDetails,
              startDate: coerceCatalogDateTimeForForm(product.activityDetails.startDate, "start"),
              endDate: coerceCatalogDateTimeForForm(product.activityDetails.endDate, "end"),
            }
          : undefined
      );
      setCarDetails(product.carDetails);
      setPackageDetails(product.packageDetails);
      setPackageActivityIds(product.packageDetails?.activityIds || []);
      setPackagePricingMode(product.packageDetails?.pricingMode || "manual");
      setPackageItinerary(product.packageDetails?.packageItinerary || []);
    } else {
      form.reset({
        name: "", type: initialType, description: "", price: 0, adultPrice: 0, childPrice: 0,
        availability: 0, status: "draft", supplier: "", groupMin: 0, groupMax: 0,
      });
      setInclusions([]); setExclusions([]); setVariants([]); setItinerary([]);
      setSeasonalPrices([]); setPromotionalPrices([]); setAvailabilityRules([]);
      setCoverImage(undefined); setLocation(undefined);
      setFlightDetails(undefined); setHotelDetails(undefined);
      setActivityDetails(undefined); setCarDetails(undefined); setPackageDetails(undefined);
      setPackageActivityIds([]); setPackagePricingMode("manual"); setPackageItinerary([]);
    }
  }, [initialType, product, form]);

  const handleCoverImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Ficheiro muito grande",
          description: "Selecione uma imagem até 5MB (JPG/PNG/WebP).",
          variant: "destructive",
        });
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setCoverImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  }, [toast]);

  const handleSubmit = (data: ProductFormData) => {
    // Validate: packages must have at least one activity
    if (data.type === "package" && packageActivityIds.length === 0) {
      toast({
        title: "Erro de validação",
        description: "Um pacote deve conter pelo menos uma atividade.",
        variant: "destructive",
      });
      return;
    }

    if (data.type === "package") {
      for (const aid of packageActivityIds) {
        const act = allProducts.find((p) => p.id === aid);
        if (!act || act.type !== "activity") continue;
        const ad = act.activityDetails;
        const s = ad?.startDate?.trim() ?? "";
        const e = ad?.endDate?.trim() ?? "";
        if (!catalogDateTimeStringsAreValidOrder(s, e)) {
          toast({
            title: "Período obrigatório nas atividades",
            description: `«${act.name}» precisa de data e hora de início e fim válidas no catálogo (edite a atividade).`,
            variant: "destructive",
          });
          return;
        }
      }
    }

    if (data.type === "activity") {
      if (!activityDetails?.meetingPoint?.trim() || !activityDetails?.duration?.trim()) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha o ponto de encontro e a duração.",
          variant: "destructive",
        });
        return;
      }
      const s = activityDetails.startDate?.trim() ?? "";
      const e = activityDetails.endDate?.trim() ?? "";
      if (!catalogDateTimeStringsAreValidOrder(s, e)) {
        toast({
          title: "Datas obrigatórias",
          description:
            "Indique data e hora de início e fim da atividade, com fim igual ou posterior ao início.",
          variant: "destructive",
        });
        return;
      }
    }

    // Clean packageItinerary: remove items referencing activities no longer in package
    const cleanedItinerary = packageItinerary.filter((item) =>
      packageActivityIds.includes(item.activityId)
    );

    // Derive numberOfDays from itinerary or packageDetails
    const computedDays = packageDetails?.numberOfDays ?? 1;

    const derivedRange = derivePackageCatalogDateRange(cleanedItinerary, allProducts);

    const finalPackageDetails: PackageDetails | undefined =
      data.type === "package"
        ? {
            destinations: packageDetails?.destinations || [],
            numberOfDays: computedDays,
            activityIds: packageActivityIds,
            pricingMode: packagePricingMode,
            packageItinerary: cleanedItinerary,
            ...(derivedRange.startDate
              ? {
                  startDate: derivedRange.startDate,
                  endDate: derivedRange.endDate ?? derivedRange.startDate,
                }
              : {}),
          }
        : undefined;

    const productData: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
      name: data.name,
      type: data.type,
      description: data.description,
      price: data.price,
      adultPrice: data.adultPrice,
      childPrice: data.childPrice,
      availability: data.availability,
      status: data.status,
      supplier: data.supplier,
      coverImage,
      images: product?.images || [],
      location,
      inclusions,
      exclusions,
      variants,
      itinerary,
      flightDetails: data.type === "flight" ? flightDetails : undefined,
      hotelDetails: data.type === "hotel" ? hotelDetails : undefined,
      activityDetails: data.type === "activity" ? activityDetails : undefined,
      carDetails: data.type === "car" ? carDetails : undefined,
      packageDetails: finalPackageDetails,
      groupMin: data.groupMin,
      groupMax: data.groupMax,
      seasonalPrices,
      promotionalPrices,
      availabilityRules,
    };
    onSubmit(productData);
    onOpenChange(false);
  };

  const addVariant = () => {
    setVariants([...variants, { id: crypto.randomUUID(), name: "", priceModifier: 0, availability: 0 }]);
  };

  const updateVariant = (index: number, field: string, value: string | number) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const addItineraryDay = () => {
    setItinerary([...itinerary, { day: itinerary.length + 1, title: "", description: "" }]);
  };

  const updateItinerary = (index: number, field: string, value: string | number) => {
    const updated = [...itinerary];
    updated[index] = { ...updated[index], [field]: value };
    setItinerary(updated);
  };

  const removeItineraryDay = (index: number) => {
    const updated = itinerary.filter((_, i) => i !== index);
    setItinerary(updated.map((item, i) => ({ ...item, day: i + 1 })));
  };

  // Build dynamic tabs based on type
  const typeTabs = typeTabConfig[currentType] || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 sm:max-w-3xl lg:max-w-5xl max-h-[90vh] flex flex-col [&>button.absolute.right-4.top-4]:hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/60">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <DialogTitle className="font-display text-xl leading-tight truncate">
                {isEditing ? "Editar Serviço" : "Novo Serviço"}
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Preencha as informações e finalize no botão de guardar.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex-1 flex flex-col min-h-0">
            <Tabs defaultValue="basic" className="w-full flex-1 flex flex-col min-h-0">
              <div className="px-6 pt-4 pb-2">
                <TabsList className="w-full justify-start overflow-x-auto flex flex-nowrap gap-1">
                  <TabsTrigger value="basic" className="shrink-0">Básico</TabsTrigger>
                  {typeTabs.map((tab) => (
                    <TabsTrigger key={tab.key} value={tab.key} className="shrink-0">
                      {tab.label}
                    </TabsTrigger>
                  ))}
                  <TabsTrigger value="variants" className="shrink-0">Variantes</TabsTrigger>
                  <TabsTrigger value="seasonal" className="shrink-0">Sazonalidade</TabsTrigger>
                  <TabsTrigger value="availability" className="shrink-0">Regras</TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-6">
              {/* BASIC TAB */}
              <TabsContent value="basic" className="space-y-4 mt-4 pb-2">
                {/* Cover Image */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Foto de Capa</label>
                  <div className="flex items-center gap-4">
                    {coverImage ? (
                      <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-border">
                        <img src={coverImage} alt="Capa" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setCoverImage(undefined)}
                          className="absolute top-1 right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                          aria-label="Remover foto de capa"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-32 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 hover:border-primary/50 transition-colors"
                        aria-label="Selecionar foto de capa"
                      >
                        <Upload className="w-5 h-5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Upload</span>
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverImageUpload}
                    />
                    <p className="text-xs text-muted-foreground">JPG, PNG ou WebP. Máx. 5MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Nome do Serviço</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Passeio às Quedas de Kalandula" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecionar tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {(Object.keys(typeLabels) as ProductType[]).map((type) => (
                              <SelectItem key={type} value={type}>
                                {typeLabels[type]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecionar estado" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Rascunho</SelectItem>
                            <SelectItem value="active">Ativo</SelectItem>
                            <SelectItem value="inactive">Inativo</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço Base (Akz)</FormLabel>
                        <FormControl>
                          <Input type="number" min={0} step={0.01} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="availability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Disponibilidade</FormLabel>
                        <FormControl>
                          <Input type="number" min={0} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Adult / Child Pricing */}
                  <FormField
                    control={form.control}
                    name="adultPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço Adulto (Akz)</FormLabel>
                        <FormControl>
                          <Input type="number" min={0} step={0.01} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="childPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preço Criança (Akz)</FormLabel>
                        <FormControl>
                          <Input type="number" min={0} step={0.01} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="supplier"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Fornecedor</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Angola Tours" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Group Size */}
                  <FormField
                    control={form.control}
                    name="groupMin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> Mín. Pessoas
                        </FormLabel>
                        <FormControl>
                          <Input type="number" min={0} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="groupMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> Máx. Pessoas
                        </FormLabel>
                        <FormControl>
                          <Input type="number" min={0} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Descrição</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descreva o serviço em detalhe..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Location */}
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium mb-2 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Localização
                    </label>
                    <LocationPicker location={location} onLocationChange={setLocation} />
                  </div>
                </div>
              </TabsContent>

              {/* TYPE-SPECIFIC TABS */}
              {typeTabs.map((tab) => (
                <TabsContent key={tab.key} value={tab.key} className="space-y-4 mt-4">
                  {tab.key === "activities" && (
                    <PackageActivitiesTab
                      activityIds={packageActivityIds}
                      onActivityIdsChange={setPackageActivityIds}
                      pricingMode={packagePricingMode}
                      onPricingModeChange={setPackagePricingMode}
                      allProducts={allProducts}
                      onCalculatedPriceChange={(price) => form.setValue("price", price)}
                    />
                  )}
                  {tab.key === "itinerary" && currentType === "package" ? (
                    <PackageItineraryTab
                      packageItinerary={packageItinerary}
                      onItineraryChange={setPackageItinerary}
                      activityIds={packageActivityIds}
                      allProducts={allProducts}
                      numberOfDays={packageDetails?.numberOfDays ?? 1}
                      onNumberOfDaysChange={(days) =>
                        setPackageDetails((prev) => ({
                          ...(prev || { destinations: [], activityIds: [], pricingMode: "manual", packageItinerary: [] }),
                          numberOfDays: days,
                        }))
                      }
                    />
                  ) : tab.key === "itinerary" && (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          Defina o itinerário dia a dia.
                        </p>
                        <Button type="button" variant="outline" size="sm" onClick={addItineraryDay}>
                          <Plus className="w-4 h-4 mr-1" /> Adicionar Dia
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {itinerary.map((day, index) => (
                          <div key={index} className="p-4 border border-border rounded-lg bg-muted/30">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-primary">Dia {day.day}</span>
                              <Button type="button" variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => removeItineraryDay(index)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div className="grid gap-3">
                              <div>
                                <label className="text-xs text-muted-foreground">Título</label>
                                <Input value={day.title} onChange={(e) => updateItinerary(index, "title", e.target.value)} placeholder="Ex: Chegada a Luanda" />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground">Descrição</label>
                                <Textarea value={day.description} onChange={(e) => updateItinerary(index, "description", e.target.value)} placeholder="Descreva as atividades do dia..." className="min-h-[60px]" />
                              </div>
                            </div>
                          </div>
                        ))}
                        {itinerary.length === 0 && (
                          <p className="text-center text-muted-foreground py-8">Nenhum dia de itinerário adicionado.</p>
                        )}
                      </div>
                    </>
                  )}

                  {tab.key === "details" && (
                    <div className="space-y-6">
                      {/* Inclusions */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">Inclusões</label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={newInclusion}
                            onChange={(e) => setNewInclusion(e.target.value)}
                            placeholder="Ex: Pequeno-almoço incluído"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && newInclusion.trim()) {
                                e.preventDefault();
                                setInclusions([...inclusions, newInclusion.trim()]);
                                setNewInclusion("");
                              }
                            }}
                          />
                          <Button type="button" variant="outline" onClick={() => {
                            if (newInclusion.trim()) { setInclusions([...inclusions, newInclusion.trim()]); setNewInclusion(""); }
                          }}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {inclusions.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-3 py-1 bg-success/10 text-success text-sm rounded-full">
                              {item}
                              <button type="button" onClick={() => setInclusions(inclusions.filter((_, idx) => idx !== i))}>
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Exclusions */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">Exclusões</label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            value={newExclusion}
                            onChange={(e) => setNewExclusion(e.target.value)}
                            placeholder="Ex: Seguro de viagem"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && newExclusion.trim()) {
                                e.preventDefault();
                                setExclusions([...exclusions, newExclusion.trim()]);
                                setNewExclusion("");
                              }
                            }}
                          />
                          <Button type="button" variant="outline" onClick={() => {
                            if (newExclusion.trim()) { setExclusions([...exclusions, newExclusion.trim()]); setNewExclusion(""); }
                          }}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {exclusions.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-1 px-3 py-1 bg-destructive/10 text-destructive text-sm rounded-full">
                              {item}
                              <button type="button" onClick={() => setExclusions(exclusions.filter((_, idx) => idx !== i))}>
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Type-specific fields */}
                  {tab.key === "flight" && (
                    <TypeSpecificFields
                      type="flight"
                      flightDetails={flightDetails}
                      onFlightDetailsChange={setFlightDetails}
                    />
                  )}
                  {tab.key === "hotel" && (
                    <TypeSpecificFields
                      type="hotel"
                      hotelDetails={hotelDetails}
                      onHotelDetailsChange={setHotelDetails}
                    />
                  )}
                  {tab.key === "activity" && (
                    <TypeSpecificFields
                      type="activity"
                      activityDetails={activityDetails}
                      onActivityDetailsChange={setActivityDetails}
                    />
                  )}
                  {tab.key === "car" && (
                    <TypeSpecificFields
                      type="car"
                      carDetails={carDetails}
                      onCarDetailsChange={setCarDetails}
                    />
                  )}
                </TabsContent>
              ))}

              {/* VARIANTS TAB */}
              <TabsContent value="variants" className="space-y-4 mt-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Adicione variantes com preços diferenciados (adulto/criança).
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={addVariant}>
                    <Plus className="w-4 h-4 mr-1" /> Adicionar Variante
                  </Button>
                </div>

                <div className="space-y-3">
                  {variants.map((variant, index) => (
                    <div key={variant.id} className="flex gap-3 items-start p-4 border border-border rounded-lg bg-muted/30">
                      <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-3">
                        <div>
                          <label className="text-xs text-muted-foreground">Nome</label>
                          <Input value={variant.name} onChange={(e) => updateVariant(index, "name", e.target.value)} placeholder="Ex: Bilhete VIP" />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Modificador (Akz)</label>
                          <Input type="number" value={variant.priceModifier} onChange={(e) => updateVariant(index, "priceModifier", Number(e.target.value))} />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Disponibilidade</label>
                          <Input type="number" min={0} value={variant.availability} onChange={(e) => updateVariant(index, "availability", Number(e.target.value))} />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Preço Adulto (Akz)</label>
                          <Input type="number" min={0} value={variant.adultPrice || ""} onChange={(e) => updateVariant(index, "adultPrice", Number(e.target.value))} />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Preço Criança (Akz)</label>
                          <Input type="number" min={0} value={variant.childPrice || ""} onChange={(e) => updateVariant(index, "childPrice", Number(e.target.value))} />
                        </div>
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="mt-5 text-destructive" onClick={() => removeVariant(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                  {variants.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Nenhuma variante adicionada.</p>
                  )}
                </div>
              </TabsContent>

              {/* Seasonal Pricing Tab */}
              <TabsContent value="seasonal" className="mt-4">
                <SeasonalPricingTab seasonalPrices={seasonalPrices} onUpdate={setSeasonalPrices} />
              </TabsContent>

              {/* Availability Rules Tab */}
              <TabsContent value="availability" className="mt-4">
                <AvailabilityRulesTab availabilityRules={availabilityRules} onUpdate={setAvailabilityRules} />
              </TabsContent>
              </div>
            </Tabs>

            <div className="px-6 py-4 border-t border-border/60 bg-background flex items-center justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "A guardar..." : isEditing ? "Guardar Alterações" : "Criar Serviço"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
