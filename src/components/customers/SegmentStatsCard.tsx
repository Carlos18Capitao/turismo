import { CustomerSegment, segmentConfig } from "@/types/customer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

interface SegmentStatsCardProps {
  stats: Record<CustomerSegment, number>;
  onSegmentClick: (segment: CustomerSegment | null) => void;
  selectedSegment: CustomerSegment | null;
}

export const SegmentStatsCard = ({
  stats,
  onSegmentClick,
  selectedSegment,
}: SegmentStatsCardProps) => {
  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  const segments: CustomerSegment[] = ["vip", "frequent", "occasional", "new", "inactive"];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Segmentação de Clientes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={selectedSegment === null ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => onSegmentClick(null)}
          >
            Todos ({total})
          </Badge>
          {segments.map((segment) => (
            <Badge
              key={segment}
              variant={selectedSegment === segment ? "default" : "outline"}
              className={`cursor-pointer ${selectedSegment === segment ? segmentConfig[segment].color : ""}`}
              onClick={() => onSegmentClick(segment)}
            >
              {segmentConfig[segment].label} ({stats[segment]})
            </Badge>
          ))}
        </div>

        <div className="space-y-2">
          {segments.map((segment) => {
            const percentage = total > 0 ? (stats[segment] / total) * 100 : 0;
            return (
              <div key={segment} className="flex items-center gap-3">
                <div className="w-20 text-sm">{segmentConfig[segment].label}</div>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${segmentConfig[segment].color.split(" ")[0]} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-12 text-sm text-right text-muted-foreground">
                  {percentage.toFixed(0)}%
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
