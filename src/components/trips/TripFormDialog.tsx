import { useState, useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MapPin, Calendar, Users, Lock, Globe, UserPlus, Loader2, Search } from "lucide-react";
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
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CustomTrip, TripVisibility } from "@/types/trip";
import { useAuth } from "@/contexts/AuthContext";
import { geocodeLocation, searchLocations, GeocodingResult } from "@/lib/geocoding";
import { toast } from "@/hooks/use-toast";
import { CURRENCY_SYMBOL } from "@/lib/currency";
import { apiFetch } from "@/lib/apiClient";
import { cn } from "@/lib/utils";

const tripFormSchema = z
  .object({
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    description: z.string().optional(),
    originName: z.string().min(2, "Origem é obrigatória"),
    destinationName: z.string().min(2, "Destino é obrigatório"),
    startDate: z.string().min(1, "Data de início é obrigatória"),
    endDate: z.string().min(1, "Data de fim é obrigatória"),
    travelers: z.number().min(1, "Mínimo 1 viajante"),
    visibility: z.enum(["private", "public", "shared"]),
    totalBudget: z.number().optional(),
  })
  .refine(
    (data) => data.endDate >= data.startDate,
    {
      message: "A data de fim não pode ser anterior à data de início.",
      path: ["endDate"],
    }
  );

type TripFormValues = z.infer<typeof tripFormSchema>;

interface TripFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<CustomTrip, "id" | "createdAt" | "updatedAt">) => void;
}

type Step = "form" | "share";

// Default coordinates for Angola (Luanda) as fallback
const ANGOLA_DEFAULT = { lat: -8.8147, lng: 13.2302 };

export const TripFormDialog = ({
  open,
  onOpenChange,
  onSubmit,
}: TripFormDialogProps) => {
  const { currentUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [originSuggestions, setOriginSuggestions] = useState<GeocodingResult[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<GeocodingResult[]>([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);
  const [searchingOrigin, setSearchingOrigin] = useState(false);
  const [searchingDest, setSearchingDest] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [pendingTrip, setPendingTrip] = useState<Omit<CustomTrip, "id" | "createdAt" | "updatedAt"> | null>(
    null
  );
  const [shareQuery, setShareQuery] = useState("");
  const [shareResults, setShareResults] = useState<{ id: string; name: string }[]>([]);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareSelected, setShareSelected] = useState<{ id: string; name: string } | null>(null);
  const shareDnRef = useRef<ReturnType<typeof window.setTimeout>>();
  const originSearchDnRef = useRef<ReturnType<typeof window.setTimeout>>();
  const destSearchDnRef = useRef<ReturnType<typeof window.setTimeout>>();
  /** Coordenadas exatas quando o utilizador escolhe uma sugestão (evita re-geocódigo ambíguo do texto curto). */
  const originCoordsPickRef = useRef<{ lat: number; lng: number } | null>(null);
  const destCoordsPickRef = useRef<{ lat: number; lng: number } | null>(null);

  const form = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      name: "",
      description: "",
      originName: "",
      destinationName: "",
      startDate: "",
      endDate: "",
      travelers: 2,
      visibility: "private",
      totalBudget: undefined,
    },
  });

  useEffect(() => {
    if (!open) return;
    setStep("form");
    setPendingTrip(null);
    setShareQuery("");
    setShareResults([]);
    setShareSelected(null);
    originCoordsPickRef.current = null;
    destCoordsPickRef.current = null;
    window.clearTimeout(originSearchDnRef.current);
    window.clearTimeout(destSearchDnRef.current);
  }, [open]);

  useEffect(() => {
    return () => {
      window.clearTimeout(originSearchDnRef.current);
      window.clearTimeout(destSearchDnRef.current);
    };
  }, []);

  useEffect(() => {
    if (step !== "share" || shareQuery.trim().length < 2) {
      setShareResults([]);
      return;
    }
    window.clearTimeout(shareDnRef.current);
    shareDnRef.current = window.setTimeout(async () => {
      setShareLoading(true);
      try {
        const rows = await apiFetch<{ id: string; name: string }[]>(
          `/my/shareable-users?q=${encodeURIComponent(shareQuery.trim())}`
        );
        setShareResults(Array.isArray(rows) ? rows : []);
      } catch {
        setShareResults([]);
        toast({
          variant: "destructive",
          title: "Erro na pesquisa",
          description: "Não foi possível pesquisar utilizadores.",
        });
      } finally {
        setShareLoading(false);
      }
    }, 350);
    return () => window.clearTimeout(shareDnRef.current);
  }, [shareQuery, step]);

  // Debounced search (evita 429 no Nominatim via proxy)
  const searchOrigin = useCallback(async (query: string) => {
    if (query.length < 2) {
      setOriginSuggestions([]);
      setSearchingOrigin(false);
      return;
    }
    setSearchingOrigin(true);
    try {
      const results = await searchLocations(query, "ao", 5);
      setOriginSuggestions(results);
      setShowOriginSuggestions(results.length > 0);
    } finally {
      setSearchingOrigin(false);
    }
  }, []);

  const searchDestination = useCallback(async (query: string) => {
    if (query.length < 2) {
      setDestSuggestions([]);
      setSearchingDest(false);
      return;
    }
    setSearchingDest(true);
    try {
      const results = await searchLocations(query, "ao", 5);
      setDestSuggestions(results);
      setShowDestSuggestions(results.length > 0);
    } finally {
      setSearchingDest(false);
    }
  }, []);

  const handleSubmit = async (values: TripFormValues) => {
    setIsSubmitting(true);

    try {
      const pickedO = originCoordsPickRef.current;
      const pickedD = destCoordsPickRef.current;

      const [geoOrigin, geoDest] = await Promise.all([
        pickedO
          ? Promise.resolve<GeocodingResult | null>({
              lat: pickedO.lat,
              lng: pickedO.lng,
              displayName: values.originName,
            })
          : geocodeLocation(values.originName, "ao"),
        pickedD
          ? Promise.resolve<GeocodingResult | null>({
              lat: pickedD.lat,
              lng: pickedD.lng,
              displayName: values.destinationName,
            })
          : geocodeLocation(values.destinationName, "ao"),
      ]);

      const originResult = geoOrigin;
      const destResult = geoDest;

      const originCoords = originResult
        ? { lat: originResult.lat, lng: originResult.lng }
        : ANGOLA_DEFAULT;

      const destCoords = destResult
        ? { lat: destResult.lat, lng: destResult.lng }
        : ANGOLA_DEFAULT;

      if (!originResult) {
        toast({
          title: "Aviso",
          description: `Não foi possível encontrar coordenadas para "${values.originName}". Usando localização padrão.`,
          variant: "destructive",
        });
      }

      if (!destResult) {
        toast({
          title: "Aviso",
          description: `Não foi possível encontrar coordenadas para "${values.destinationName}". Usando localização padrão.`,
          variant: "destructive",
        });
      }

      originCoordsPickRef.current = null;
      destCoordsPickRef.current = null;

      const tripData: Omit<CustomTrip, "id" | "createdAt" | "updatedAt"> = {
        name: values.name,
        description: values.description,
        visibility: values.visibility as TripVisibility,
        status: "draft",
        createdBy: currentUser?.id || "user-1",
        createdByName: currentUser?.name || "Utilizador",
        route: {
          origin: { ...originCoords, name: values.originName },
          destination: { ...destCoords, name: values.destinationName },
          waypoints: [],
          totalDistance: 0,
          estimatedDuration: 0,
        },
        itinerary: [],
        startDate: values.startDate,
        endDate: values.endDate,
        totalBudget: values.totalBudget,
        estimatedCost: 0,
        currency: "AOA",
        travelers: values.travelers,
        tags: [],
      };

      if (values.visibility === "shared") {
        setPendingTrip(tripData);
        setShareSelected(null);
        setShareQuery("");
        setShareResults([]);
        setStep("share");
        return;
      }

      onSubmit(tripData);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating trip:", error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao criar o roteiro. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishCreateFlow = () => {
    originCoordsPickRef.current = null;
    destCoordsPickRef.current = null;
    form.reset();
    setStep("form");
    setPendingTrip(null);
    setShareQuery("");
    setShareResults([]);
    setShareSelected(null);
    onOpenChange(false);
  };

  const handleConfirmShare = () => {
    if (!pendingTrip || !shareSelected) {
      toast({
        title: "Selecione um utilizador",
        description: "Pesquise pelo nome e escolha quem poderá ver este roteiro.",
        variant: "destructive",
      });
      return;
    }
    onSubmit({ ...pendingTrip, sharedWithUserIds: [shareSelected.id] });
    finishCreateFlow();
  };

  // Extract short name from display name
  const getShortName = (displayName: string) => {
    const parts = displayName.split(",");
    return parts.slice(0, 2).join(",").trim();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg overflow-visible">
        {step === "share" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary" />
                Com quem quer partilhar?
              </DialogTitle>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Pesquise pelo <strong>nome</strong> da pessoa registada. Só poderá ver este roteiro (para além de si).
              </p>
            </DialogHeader>
            <div className="space-y-3 py-2">
              <Input
                placeholder="Digite pelo menos 2 letras do nome…"
                value={shareQuery}
                onChange={(e) => setShareQuery(e.target.value)}
                autoFocus
              />
              <div className="relative min-h-[120px] rounded-md border border-border bg-card">
                {shareLoading && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/50">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                )}
                {shareQuery.trim().length < 2 ? (
                  <p className="p-4 text-sm text-muted-foreground">
                    Escreva no mínimo 2 caracteres para pesquisar.
                  </p>
                ) : shareResults.length === 0 && !shareLoading ? (
                  <p className="p-4 text-sm text-muted-foreground">Sem resultados.</p>
                ) : (
                  <ul className="max-h-52 overflow-y-auto divide-y divide-border">
                    {shareResults.map((u) => (
                      <li key={u.id}>
                        <button
                          type="button"
                          onClick={() => setShareSelected(u)}
                          className={cn(
                            "w-full px-3 py-2.5 text-left text-sm hover:bg-accent transition-colors",
                            shareSelected?.id === u.id && "bg-accent font-medium"
                          )}
                        >
                          {u.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep("form");
                  setPendingTrip(null);
                }}
              >
                Voltar
              </Button>
              <Button type="button" onClick={handleConfirmShare} disabled={!shareSelected}>
                Criar e partilhar
              </Button>
            </div>
          </>
        ) : (
          <>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Criar Novo Roteiro
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Roteiro</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Road Trip Lisboa - Algarve" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva a sua viagem..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="originName"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel>Origem</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="Ex: Luanda"
                          {...field}
                          autoComplete="off"
                          onChange={(e) => {
                            originCoordsPickRef.current = null;
                            field.onChange(e);
                            const v = e.target.value;
                            window.clearTimeout(originSearchDnRef.current);
                            if (v.length < 2) {
                              setOriginSuggestions([]);
                              setShowOriginSuggestions(false);
                              setSearchingOrigin(false);
                              return;
                            }
                            originSearchDnRef.current = window.setTimeout(() => {
                              void searchOrigin(v);
                            }, 550);
                          }}
                          onFocus={() => {
                            if (originSuggestions.length > 0) setShowOriginSuggestions(true);
                          }}
                          onBlur={(e) => {
                            field.onBlur();
                            window.setTimeout(() => setShowOriginSuggestions(false), 200);
                          }}
                        />
                        {searchingOrigin && (
                          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                        )}
                        {showOriginSuggestions && originSuggestions.length > 0 && (
                          <div
                            className="absolute z-[2000] top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg max-h-48 overflow-y-auto"
                            role="listbox"
                            aria-label="Sugestões de origem"
                          >
                            {originSuggestions.map((suggestion, idx) => (
                              <button
                                key={`${suggestion.lat}-${suggestion.lng}-${idx}`}
                                type="button"
                                role="option"
                                className="w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors flex items-center gap-2"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  originCoordsPickRef.current = {
                                    lat: suggestion.lat,
                                    lng: suggestion.lng,
                                  };
                                  form.setValue("originName", getShortName(suggestion.displayName));
                                  void form.trigger("originName");
                                  setShowOriginSuggestions(false);
                                }}
                              >
                                <Search className="w-3 h-3 text-muted-foreground shrink-0" />
                                <span className="truncate">{suggestion.displayName}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="destinationName"
                render={({ field }) => (
                  <FormItem className="relative">
                    <FormLabel>Destino</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="Ex: Lubango"
                          {...field}
                          autoComplete="off"
                          onChange={(e) => {
                            destCoordsPickRef.current = null;
                            field.onChange(e);
                            const v = e.target.value;
                            window.clearTimeout(destSearchDnRef.current);
                            if (v.length < 2) {
                              setDestSuggestions([]);
                              setShowDestSuggestions(false);
                              setSearchingDest(false);
                              return;
                            }
                            destSearchDnRef.current = window.setTimeout(() => {
                              void searchDestination(v);
                            }, 550);
                          }}
                          onFocus={() => {
                            if (destSuggestions.length > 0) setShowDestSuggestions(true);
                          }}
                          onBlur={(e) => {
                            field.onBlur();
                            window.setTimeout(() => setShowDestSuggestions(false), 200);
                          }}
                        />
                        {searchingDest && (
                          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                        )}
                        {showDestSuggestions && destSuggestions.length > 0 && (
                          <div
                            className="absolute z-[2000] top-full left-0 right-0 mt-1 bg-popover border border-border rounded-md shadow-lg max-h-48 overflow-y-auto"
                            role="listbox"
                            aria-label="Sugestões de destino"
                          >
                            {destSuggestions.map((suggestion, idx) => (
                              <button
                                key={`${suggestion.lat}-${suggestion.lng}-${idx}`}
                                type="button"
                                role="option"
                                className="w-full px-3 py-2 text-left text-sm hover:bg-accent transition-colors flex items-center gap-2"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  destCoordsPickRef.current = {
                                    lat: suggestion.lat,
                                    lng: suggestion.lng,
                                  };
                                  form.setValue(
                                    "destinationName",
                                    getShortName(suggestion.displayName)
                                  );
                                  void form.trigger("destinationName");
                                  setShowDestSuggestions(false);
                                }}
                              >
                                <Search className="w-3 h-3 text-muted-foreground shrink-0" />
                                <span className="truncate">{suggestion.displayName}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Data Início
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        max={form.watch("endDate") || undefined}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          void form.trigger("endDate");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Data Fim
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        min={form.watch("startDate") || undefined}
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          void form.trigger("endDate");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="travelers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> Viajantes
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="totalBudget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orçamento ({CURRENCY_SYMBOL})</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Opcional"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibilidade</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="private" id="private" />
                        <label htmlFor="private" className="flex items-center gap-1 text-sm cursor-pointer">
                          <Lock className="w-3 h-3" /> Privado
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="shared" id="shared" />
                        <label htmlFor="shared" className="flex items-center gap-1 text-sm cursor-pointer">
                          <UserPlus className="w-3 h-3" /> Partilhado
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="public" id="public" />
                        <label htmlFor="public" className="flex items-center gap-1 text-sm cursor-pointer">
                          <Globe className="w-3 h-3" /> Público
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  {field.value === "shared" && (
                    <FormDescription>
                      No passo seguinte escolherá o utilizador pelo nome — a privacidade fica definida apenas na criação.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    A buscar coordenadas...
                  </>
                ) : (
                  "Criar Roteiro"
                )}
              </Button>
            </div>
          </form>
        </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
