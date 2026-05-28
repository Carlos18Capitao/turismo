import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Star, TrendingUp, Users, MessageSquare } from "lucide-react";

interface FeedbackStatsCardProps {
  averageRating: number;
  totalFeedback: number;
  distribution: Record<number, number>;
  totalCustomers: number;
}

export const FeedbackStatsCard = ({
  averageRating,
  totalFeedback,
  distribution,
  totalCustomers,
}: FeedbackStatsCardProps) => {
  const getRatingPercentage = (rating: number) => {
    if (totalFeedback === 0) return 0;
    return (distribution[rating] / totalFeedback) * 100;
  };

  const satisfactionScore = totalFeedback > 0
    ? Math.round(((distribution[4] + distribution[5]) / totalFeedback) * 100)
    : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Satisfação do Cliente
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-center gap-1 text-3xl font-bold text-amber-500">
              <Star className="w-6 h-6 fill-current" />
              {averageRating.toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Média</div>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <div className="text-3xl font-bold text-primary">{satisfactionScore}%</div>
            <div className="text-xs text-muted-foreground mt-1">Satisfeitos</div>
          </div>
          <div className="p-4 bg-muted rounded-lg">
            <div className="text-3xl font-bold text-foreground">{totalFeedback}</div>
            <div className="text-xs text-muted-foreground mt-1">Avaliações</div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Distribuição de Avaliações</h4>
          {[5, 4, 3, 2, 1].map((rating) => (
            <div key={rating} className="flex items-center gap-2">
              <div className="flex items-center gap-1 w-12">
                <span className="text-sm">{rating}</span>
                <Star className="w-3 h-3 text-amber-500 fill-current" />
              </div>
              <Progress value={getRatingPercentage(rating)} className="flex-1 h-2" />
              <span className="text-sm text-muted-foreground w-8 text-right">
                {distribution[rating] || 0}
              </span>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">{totalCustomers}</div>
              <div className="text-xs text-muted-foreground">Total Clientes</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">
                {totalCustomers > 0 ? Math.round((totalFeedback / totalCustomers) * 100) : 0}%
              </div>
              <div className="text-xs text-muted-foreground">Taxa Resposta</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
