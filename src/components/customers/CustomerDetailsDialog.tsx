import { Customer, CustomerInteraction, CustomerFeedback, segmentConfig, ratingLabels } from "@/types/customer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  MessageSquare,
  CheckCircle,
  Clock,
  Heart,
  Plane,
  Send,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { useState } from "react";
import { formatCurrency } from "@/lib/currency";

interface CustomerDetailsDialogProps {
  customer: Customer | null;
  interactions: CustomerInteraction[];
  feedback: CustomerFeedback[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRespondToFeedback: (feedbackId: string, response: string) => void;
  onDelete?: (customer: Customer) => void;
}

export const CustomerDetailsDialog = ({
  customer,
  interactions,
  feedback,
  open,
  onOpenChange,
  onRespondToFeedback,
  onDelete,
}: CustomerDetailsDialogProps) => {
  const [responseText, setResponseText] = useState<Record<string, string>>({});

  if (!customer) return null;

  const segment = segmentConfig[customer.segment];

  const handleSendResponse = (feedbackId: string) => {
    if (responseText[feedbackId]?.trim()) {
      onRespondToFeedback(feedbackId, responseText[feedbackId]);
      setResponseText((prev) => ({ ...prev, [feedbackId]: "" }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 sm:max-w-4xl lg:max-w-5xl max-h-[90vh] flex flex-col [&>button.absolute.right-4.top-4]:hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border/60">
          <div className="flex items-start justify-between gap-4">
            <DialogTitle className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-lg font-semibold text-primary">
                    {customer.firstName[0]}{customer.lastName[0]}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display text-xl leading-tight truncate">
                      {customer.firstName} {customer.lastName}
                    </span>
                    <Badge className={segment.color}>{segment.label}</Badge>
                  </div>
                  <p className="text-sm font-normal text-muted-foreground mt-1">
                    Cliente desde {format(new Date(customer.createdAt), "MMMM yyyy", { locale: pt })}
                  </p>
                </div>
              </div>
            </DialogTitle>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => onOpenChange(false)}
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full flex-1 flex flex-col min-h-0">
          <div className="px-6 pt-4 pb-2">
            <TabsList className="w-full justify-start overflow-x-auto flex flex-nowrap gap-1">
              <TabsTrigger value="profile" className="shrink-0">Perfil</TabsTrigger>
              <TabsTrigger value="preferences" className="shrink-0">Preferências</TabsTrigger>
              <TabsTrigger value="interactions" className="shrink-0">
                Interações ({interactions.length})
              </TabsTrigger>
              <TabsTrigger value="feedback" className="shrink-0">
                Feedback ({feedback.length})
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-6">
            <TabsContent value="profile" className="space-y-6 mt-4">
              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <User className="w-4 h-4" /> Informações de Contacto
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span>{customer.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{customer.phone === "-" ? "Por definir" : customer.phone}</span>
                    </div>
                    {customer.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div>{customer.address.street}</div>
                          <div>{customer.address.postalCode} {customer.address.city}</div>
                          <div>{customer.address.country}</div>
                        </div>
                      </div>
                    )}
                    {customer.dateOfBirth && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>
                          Nascimento: {format(new Date(customer.dateOfBirth), "dd/MM/yyyy")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Estatísticas</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <div className="text-3xl font-bold">{customer.totalBookings}</div>
                      <div className="text-sm text-muted-foreground">Reservas</div>
                    </div>
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <div className="text-3xl font-bold">{formatCurrency(customer.totalSpent)}</div>
                      <div className="text-sm text-muted-foreground">Total Gasto</div>
                    </div>
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <div className="text-3xl font-bold flex items-center justify-center gap-1">
                        <Star className="w-5 h-5 text-amber-500 fill-current" />
                        {customer.averageRating.toFixed(1)}
                      </div>
                      <div className="text-sm text-muted-foreground">Avaliação Média</div>
                    </div>
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <div className="text-3xl font-bold">{customer.loyaltyPoints}</div>
                      <div className="text-sm text-muted-foreground">Pontos</div>
                    </div>
                  </div>
                </div>
              </div>

              {customer.notes && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                  <h4 className="font-semibold mb-2">Notas</h4>
                  <p className="text-sm text-muted-foreground">{customer.notes}</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="preferences" className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Heart className="w-4 h-4" /> Preferências de Viagem
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Estilo de Viagem</div>
                      <Badge variant="secondary" className="capitalize">
                        {customer.preferences.travelStyle}
                      </Badge>
                    </div>
                    {customer.preferences.preferredDestinations.length > 0 && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-1">Destinos Favoritos</div>
                        <div className="flex flex-wrap gap-1">
                          {customer.preferences.preferredDestinations.map((dest) => (
                            <Badge key={dest} variant="outline">
                              {dest}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {customer.preferences.preferredProductTypes.length > 0 && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-1">Tipos de Produto</div>
                        <div className="flex flex-wrap gap-1">
                          {customer.preferences.preferredProductTypes.map((type) => (
                            <Badge key={type} variant="outline" className="capitalize">
                              <Plane className="w-3 h-3 mr-1" />
                              {type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Comunicação
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Canal Preferido</div>
                      <Badge variant="secondary" className="capitalize">
                        {customer.preferences.communicationPreference}
                      </Badge>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Newsletter</div>
                      <Badge variant={customer.preferences.newsletter ? "default" : "outline"}>
                        {customer.preferences.newsletter ? "Subscrito" : "Não Subscrito"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {customer.preferences.specialRequests && (
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold mb-2">Pedidos Especiais</h4>
                  <p className="text-sm text-muted-foreground">
                    {customer.preferences.specialRequests}
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="interactions" className="space-y-4 mt-4">
              {interactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Sem interações registadas
                </div>
              ) : (
                interactions.map((interaction) => (
                  <div
                    key={interaction.id}
                    className="p-4 border rounded-lg space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {interaction.type}
                        </Badge>
                        <span className="font-medium">{interaction.subject}</span>
                      </div>
                      <Badge variant={interaction.resolved ? "default" : "secondary"}>
                        {interaction.resolved ? (
                          <><CheckCircle className="w-3 h-3 mr-1" /> Resolvido</>
                        ) : (
                          <><Clock className="w-3 h-3 mr-1" /> Pendente</>
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{interaction.description}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Atendido por: {interaction.handledBy}</span>
                      <span>{format(new Date(interaction.date), "dd/MM/yyyy")}</span>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="feedback" className="space-y-4 mt-4">
              {feedback.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Sem feedback registado
                </div>
              ) : (
                feedback.map((fb) => (
                  <div key={fb.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{fb.title}</div>
                        {fb.productName && (
                          <div className="text-sm text-muted-foreground">{fb.productName}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < fb.rating
                                ? "text-amber-500 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm">{fb.comment}</p>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(fb.date), "dd/MM/yyyy")}
                    </div>

                    {fb.response ? (
                      <div className="p-3 bg-muted rounded-lg">
                        <div className="text-xs text-muted-foreground mb-1">
                          Resposta ({format(new Date(fb.responseDate!), "dd/MM/yyyy")})
                        </div>
                        <p className="text-sm">{fb.response}</p>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Textarea
                          placeholder="Escrever resposta..."
                          value={responseText[fb.id] || ""}
                          onChange={(e) =>
                            setResponseText((prev) => ({ ...prev, [fb.id]: e.target.value }))
                          }
                          className="text-sm"
                          rows={2}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleSendResponse(fb.id)}
                          disabled={!responseText[fb.id]?.trim()}
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </TabsContent>
          </div>
        </Tabs>

        <div className="px-6 py-4 border-t border-border/60 bg-background flex flex-wrap items-center justify-between gap-3">
          {onDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="order-last sm:order-first"
              onClick={() => onDelete(customer)}
            >
              Eliminar cliente
            </Button>
          ) : (
            <span className="hidden sm:block" aria-hidden />
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
