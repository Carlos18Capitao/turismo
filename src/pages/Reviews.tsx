import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageSquare,
  Calendar,
  ThumbsUp,
  Send,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";
import { apiFetch, ApiError } from "@/lib/apiClient";
import type { MyReviewsResponse, ReviewAwaitingDto } from "@/types/review";

function StarRating({
  rating,
  onRate,
  interactive = false,
}: {
  rating: number;
  onRate?: (rating: number) => void;
  interactive?: boolean;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1" role={interactive ? "group" : undefined}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = (hover || rating) >= star;
        const icon = (
          <Star
            className={`w-5 h-5 ${filled ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
          />
        );
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              className="cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onRate?.(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${star} estrelas`}
            >
              {icon}
            </button>
          );
        }
        return (
          <span key={star} className="inline-flex" aria-hidden>
            {icon}
          </span>
        );
      })}
    </div>
  );
}

function completedDateDisplay(iso: string): Date {
  try {
    const d = parseISO(iso);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  } catch {
    return new Date();
  }
}

export default function Reviews() {
  const [data, setData] = useState<MyReviewsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<ReviewAwaitingDto | null>(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch<MyReviewsResponse>("/my/reviews");
      setData(res);
    } catch (err) {
      console.error(err);
      const msg =
        err instanceof ApiError && err.status === 401
          ? "Inicie sessão para ver as suas avaliações."
          : "Não foi possível carregar as avaliações.";
      toast.error(msg);
      setData({
        awaiting: [],
        submitted: [],
        stats: { submittedCount: 0, pendingCount: 0, averageRating: null },
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const openReviewDialog = (trip: ReviewAwaitingDto) => {
    setReviewTarget(trip);
    setNewRating(0);
    setNewComment("");
  };

  const closeReviewDialog = () => {
    setReviewTarget(null);
    setNewRating(0);
    setNewComment("");
  };

  const handleSubmitReview = async () => {
    if (!reviewTarget) return;
    if (newRating === 0) {
      toast.error("Por favor, selecione uma classificação");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiFetch("/my/reviews", {
        method: "POST",
        body: JSON.stringify({
          bookingId: reviewTarget.bookingId,
          rating: newRating,
          comment: newComment.trim(),
        }),
      });
      toast.success("Avaliação enviada com sucesso!");
      closeReviewDialog();
      await loadReviews();
    } catch (err) {
      console.error(err);
      const msg =
        err instanceof ApiError
          ? err.body?.message ?? err.message
          : "Não foi possível enviar a avaliação.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingReviews = data?.awaiting ?? [];
  const completedReviews = data?.submitted ?? [];
  const stats = data?.stats;
  const profileIncomplete = data?.profileIncomplete;

  const avgLabel = useMemo(() => {
    if (stats?.averageRating == null) return "—";
    return stats.averageRating.toFixed(1);
  }, [stats?.averageRating]);

  const showEmptyLists =
    !isLoading && pendingReviews.length === 0 && completedReviews.length === 0 && !profileIncomplete;

  return (
    <div className="h-screen overflow-hidden flex bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Avaliações</h1>
            <p className="text-muted-foreground">
              Partilhe a sua experiência e ajude outros viajantes
            </p>
          </div>

          {profileIncomplete && (
            <Alert variant="default" className="mb-6 border-amber-500/40 bg-amber-500/5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertTitle>Perfil de cliente indisponível</AlertTitle>
              <AlertDescription>
                A sua conta não está associada a um perfil de cliente (situação típica de utilizadores
                criados apenas no backoffice). As avaliações estão disponíveis para contas registadas
                no portal, que criam automaticamente esse perfil.
              </AlertDescription>
            </Alert>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                {isLoading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-100">
                      <Star className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats?.submittedCount ?? 0}</p>
                      <p className="text-sm text-muted-foreground">Avaliações Feitas</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                {isLoading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-orange-100">
                      <MessageSquare className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats?.pendingCount ?? 0}</p>
                      <p className="text-sm text-muted-foreground">Pendentes</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                {isLoading ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100">
                      <ThumbsUp className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{avgLabel}</p>
                      <p className="text-sm text-muted-foreground">Média das Avaliações</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Pending Reviews */}
          {!isLoading && pendingReviews.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4">Aguardam Avaliação</h2>
              <div className="space-y-4">
                {pendingReviews.map((trip) => (
                  <Card key={trip.bookingId}>
                    <CardContent className="p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="font-semibold">{trip.productName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {trip.destination?.trim() ? trip.destination : "—"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            <Calendar className="w-3 h-3 inline mr-1" />
                            Concluído em{" "}
                            {format(completedDateDisplay(trip.completedDate), "dd 'de' MMMM 'de' yyyy", {
                              locale: pt,
                            })}
                          </p>
                        </div>
                        <Button className="shrink-0 self-start" onClick={() => openReviewDialog(trip)}>
                          <Star className="w-4 h-4 mr-2" />
                          Avaliar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Completed Reviews */}
          {!isLoading && completedReviews.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Minhas Avaliações</h2>
              <div className="space-y-4">
                {completedReviews.map((trip) => (
                  <Card key={trip.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="font-semibold">{trip.productName}</h3>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Avaliado
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {trip.destination?.trim() ? trip.destination : "—"}
                          </p>

                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <StarRating rating={trip.rating} />
                              <span className="text-sm text-muted-foreground">
                                {format(completedDateDisplay(trip.createdAt), "dd/MM/yyyy", {
                                  locale: pt,
                                })}
                              </span>
                            </div>
                            {trip.comment?.trim() ? (
                              <p className="text-sm">{trip.comment}</p>
                            ) : (
                              <p className="text-sm text-muted-foreground italic">Sem comentário escrito.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {showEmptyLists && (
            <Card>
              <CardContent className="p-12 text-center">
                <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Sem viagens para avaliar</h3>
                <p className="text-muted-foreground">
                  Quando concluir uma reserva (após a data de check-out), poderá deixar a sua avaliação
                  aqui.
                </p>
              </CardContent>
            </Card>
          )}

          <Dialog
            open={reviewTarget !== null}
            onOpenChange={(open) => {
              if (!open) closeReviewDialog();
            }}
          >
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Avaliar experiência</DialogTitle>
                <DialogDescription>
                  {reviewTarget ? (
                    <>
                      <span className="font-medium text-foreground">{reviewTarget.productName}</span>
                      {reviewTarget.destination?.trim() ? (
                        <span className="block text-muted-foreground mt-1">{reviewTarget.destination}</span>
                      ) : null}
                    </>
                  ) : null}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div>
                  <p className="text-sm font-medium mb-2">Classificação</p>
                  <StarRating rating={newRating} onRate={setNewRating} interactive />
                </div>
                <div>
                  <label htmlFor="review-comment" className="text-sm font-medium mb-2 block">
                    Comentário (opcional)
                  </label>
                  <Textarea
                    id="review-comment"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Partilhe a sua experiência..."
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button type="button" variant="outline" onClick={closeReviewDialog} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="button" onClick={() => void handleSubmitReview()} disabled={isSubmitting}>
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? "A enviar…" : "Enviar"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
