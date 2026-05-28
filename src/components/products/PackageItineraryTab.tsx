import { useState, useMemo } from "react";
import {
  Plus,
  Trash2,
  Clock,
  Calendar,
  ChevronDown,
  ChevronUp,
  StickyNote,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Product, PackageItineraryItem } from "@/types/product";
import { cn } from "@/lib/utils";
import { derivePackageCatalogDateRange } from "@/lib/packageDateRange";

interface PackageItineraryTabProps {
  packageItinerary: PackageItineraryItem[];
  onItineraryChange: (items: PackageItineraryItem[]) => void;
  activityIds: string[];
  allProducts: Product[];
  numberOfDays: number;
  onNumberOfDaysChange: (days: number) => void;
}

export const PackageItineraryTab = ({
  packageItinerary,
  onItineraryChange,
  activityIds,
  allProducts,
  numberOfDays,
  onNumberOfDaysChange,
}: PackageItineraryTabProps) => {
  const [expandedDay, setExpandedDay] = useState<number | null>(1);

  const derivedPackageRange = useMemo(
    () => derivePackageCatalogDateRange(packageItinerary, allProducts),
    [packageItinerary, allProducts]
  );

  const packageActivities = useMemo(
    () =>
      activityIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter(Boolean) as Product[],
    [allProducts, activityIds]
  );

  // Group itinerary items by day
  const itemsByDay = useMemo(() => {
    const grouped: Record<number, PackageItineraryItem[]> = {};
    for (let d = 1; d <= Math.max(numberOfDays, 1); d++) {
      grouped[d] = packageItinerary
        .filter((item) => item.dayNumber === d)
        .sort((a, b) => a.order - b.order);
    }
    return grouped;
  }, [packageItinerary, numberOfDays]);

  // Activities not yet assigned to any day
  const unassignedActivities = useMemo(
    () =>
      packageActivities.filter(
        (a) => !packageItinerary.some((item) => item.activityId === a.id)
      ),
    [packageActivities, packageItinerary]
  );

  // --- Day management ---

  const addDay = () => {
    const newDayNum = numberOfDays + 1;
    onNumberOfDaysChange(newDayNum);
    setExpandedDay(newDayNum);
  };

  const removeDay = (dayNum: number) => {
    // Remove all itinerary items for this day, then re-number remaining days
    const withoutDay = packageItinerary.filter((i) => i.dayNumber !== dayNum);
    // Re-number items that were in days after the removed one
    const renumbered = withoutDay.map((item) => ({
      ...item,
      dayNumber: item.dayNumber > dayNum ? item.dayNumber - 1 : item.dayNumber,
    }));
    onItineraryChange(renumbered);
    const newTotal = numberOfDays - 1;
    onNumberOfDaysChange(Math.max(newTotal, 1));
    // Adjust expanded day if needed
    if (expandedDay === dayNum) {
      setExpandedDay(newTotal >= 1 ? Math.min(dayNum, newTotal) : null);
    } else if (expandedDay !== null && expandedDay > dayNum) {
      setExpandedDay(expandedDay - 1);
    }
  };

  // --- Item management ---

  const addItemToDay = (dayNumber: number, activityId: string) => {
    const dayItems = packageItinerary.filter((i) => i.dayNumber === dayNumber);
    if (dayItems.some((i) => i.activityId === activityId)) return;

    const newItem: PackageItineraryItem = {
      id: crypto.randomUUID(),
      dayNumber,
      activityId,
      order: dayItems.length + 1,
      notes: "",
    };
    onItineraryChange([...packageItinerary, newItem]);
  };

  const removeItem = (itemId: string) => {
    const item = packageItinerary.find((i) => i.id === itemId);
    const updated = packageItinerary.filter((i) => i.id !== itemId);
    if (item) {
      const dayItems = updated.filter((i) => i.dayNumber === item.dayNumber);
      dayItems.forEach((di, idx) => {
        di.order = idx + 1;
      });
    }
    onItineraryChange(updated);
  };

  const updateItem = (
    itemId: string,
    updates: Partial<PackageItineraryItem>
  ) => {
    onItineraryChange(
      packageItinerary.map((i) => (i.id === itemId ? { ...i, ...updates } : i))
    );
  };

  const moveItem = (itemId: string, direction: "up" | "down") => {
    const item = packageItinerary.find((i) => i.id === itemId);
    if (!item) return;

    const dayItems = packageItinerary
      .filter((i) => i.dayNumber === item.dayNumber)
      .sort((a, b) => a.order - b.order);

    const idx = dayItems.findIndex((i) => i.id === itemId);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= dayItems.length) return;

    const updated = packageItinerary.map((i) => {
      if (i.id === dayItems[idx].id)
        return { ...i, order: dayItems[swapIdx].order };
      if (i.id === dayItems[swapIdx].id)
        return { ...i, order: dayItems[idx].order };
      return i;
    });
    onItineraryChange(updated);
  };

  const getActivity = (activityId: string) =>
    allProducts.find((p) => p.id === activityId);

  const days = Array.from(
    { length: Math.max(numberOfDays, 1) },
    (_, i) => i + 1
  );

  // --- Empty state when no activities selected ---
  if (activityIds.length === 0) {
    return (
      <div className="text-center py-10 border-2 border-dashed border-border rounded-lg">
        <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">
          Adicione atividades na aba{" "}
          <span className="font-medium text-foreground">Atividades</span> antes
          de construir o itinerário.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {derivedPackageRange.startDate && derivedPackageRange.endDate && (
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 text-sm">
          <p className="font-medium text-foreground flex items-center gap-2">
            <Calendar className="w-4 h-4 shrink-0" />
            Período do pacote (1.ª → última atividade)
          </p>
          <p className="text-foreground mt-1 tabular-nums">
            {derivedPackageRange.startDate.replace("T", " ")} — {derivedPackageRange.endDate.replace("T", " ")}
          </p>
        </div>
      )}

      {/* Unassigned notice */}
      {unassignedActivities.length > 0 && (
        <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-warning">
              {unassignedActivities.length} atividade(s) por agendar:
            </p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {unassignedActivities.map((a) => (
                <Badge key={a.id} variant="outline" className="text-xs">
                  {a.name}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Day list */}
      <div className="space-y-3">
        {days.map((dayNum) => {
          const dayItems = itemsByDay[dayNum] || [];
          const isExpanded = expandedDay === dayNum;
          const availableForDay = packageActivities.filter(
            (a) => !dayItems.some((i) => i.activityId === a.id)
          );
          const isOnlyDay = numberOfDays === 1;

          return (
            <div
              key={dayNum}
              className="border border-border rounded-lg overflow-hidden bg-card"
            >
              {/* Day header */}
              <div className="flex items-center bg-muted/40">
                <button
                  type="button"
                  className="flex-1 flex items-center gap-2 p-3 hover:bg-muted/60 transition-colors text-left"
                  onClick={() =>
                    setExpandedDay(isExpanded ? null : dayNum)
                  }
                >
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary-foreground">
                      {dayNum}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    Dia {dayNum}
                  </span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "text-xs",
                      dayItems.length === 0 &&
                        "bg-destructive/10 text-destructive border-destructive/20"
                    )}
                  >
                    {dayItems.length === 0
                      ? "Sem atividades"
                      : `${dayItems.length} atividade(s)`}
                  </Badge>
                  <span className="ml-auto pr-2">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </span>
                </button>

                {/* Remove day button — only shown when more than 1 day */}
                {!isOnlyDay && (
                  <button
                    type="button"
                    onClick={() => removeDay(dayNum)}
                    className="p-3 text-destructive hover:bg-destructive/10 transition-colors border-l border-border"
                    title={`Remover Dia ${dayNum}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Day body */}
              {isExpanded && (
                <div className="p-3 space-y-3 border-t border-border">
                  {/* Activity list */}
                  {dayItems.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">
                      Nenhuma atividade agendada. Selecione abaixo.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {dayItems.map((item, idx) => {
                        const activity = getActivity(item.activityId);
                        if (!activity) return null;
                        return (
                          <div
                            key={item.id}
                            className="flex items-start gap-2 p-3 rounded-lg border border-border bg-background"
                          >
                            {/* Reorder arrows */}
                            <div className="flex flex-col gap-1 pt-1 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5"
                                disabled={idx === 0}
                                onClick={() => moveItem(item.id, "up")}
                              >
                                <ChevronUp className="w-3 h-3" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5"
                                disabled={idx === dayItems.length - 1}
                                onClick={() => moveItem(item.id, "down")}
                              >
                                <ChevronDown className="w-3 h-3" />
                              </Button>
                            </div>

                            <div className="flex-1 space-y-2 min-w-0">
                              {/* Activity header row */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {activity.coverImage ? (
                                    <img
                                      src={activity.coverImage}
                                      alt={activity.name}
                                      className="w-8 h-8 rounded object-cover shrink-0"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded bg-muted flex items-center justify-center shrink-0">
                                      <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">
                                      {activity.name}
                                    </p>
                                    {activity.activityDetails?.duration && (
                                      <p className="text-xs text-muted-foreground">
                                        {activity.activityDetails.duration}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-destructive shrink-0"
                                  onClick={() => removeItem(item.id)}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>

                              {/* Time row */}
                              <div className="flex items-center gap-2 flex-wrap">
                                <Clock className="w-3 h-3 text-muted-foreground shrink-0" />
                                <div className="flex items-center gap-1">
                                  <Input
                                    type="time"
                                    value={item.startTime || ""}
                                    onChange={(e) =>
                                      updateItem(item.id, {
                                        startTime: e.target.value,
                                      })
                                    }
                                    className="h-7 w-28 text-xs"
                                    placeholder="Início"
                                  />
                                  <span className="text-xs text-muted-foreground">
                                    →
                                  </span>
                                  <Input
                                    type="time"
                                    value={item.endTime || ""}
                                    onChange={(e) =>
                                      updateItem(item.id, {
                                        endTime: e.target.value,
                                      })
                                    }
                                    className="h-7 w-28 text-xs"
                                    placeholder="Fim"
                                  />
                                </div>
                                {item.startTime &&
                                  item.endTime &&
                                  item.endTime <= item.startTime && (
                                    <span className="text-xs text-destructive">
                                      Hora de fim deve ser maior que início
                                    </span>
                                  )}
                              </div>

                              {/* Notes row */}
                              <div className="flex items-start gap-1">
                                <StickyNote className="w-3 h-3 text-muted-foreground mt-1.5 shrink-0" />
                                <Input
                                  value={item.notes || ""}
                                  onChange={(e) =>
                                    updateItem(item.id, {
                                      notes: e.target.value,
                                    })
                                  }
                                  className="h-7 text-xs"
                                  placeholder="Notas opcionais..."
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add activity selector */}
                  {availableForDay.length > 0 && (
                    <>
                      {dayItems.length > 0 && (
                        <Separator className="my-1" />
                      )}
                      <Select
                        onValueChange={(val) => addItemToDay(dayNum, val)}
                        value=""
                      >
                        <SelectTrigger className="h-8 text-xs border-dashed">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Plus className="w-3.5 h-3.5" />
                            <span>Adicionar atividade a este dia</span>
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          {availableForDay.map((a) => (
                            <SelectItem key={a.id} value={a.id}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}

                  {availableForDay.length === 0 && dayItems.length > 0 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">
                      Todas as atividades do pacote já estão agendadas neste
                      dia.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Day button */}
      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed gap-2 text-muted-foreground hover:text-foreground"
        onClick={addDay}
      >
        <Plus className="w-4 h-4" />
        Adicionar Dia {numberOfDays + 1}
      </Button>
    </div>
  );
};
