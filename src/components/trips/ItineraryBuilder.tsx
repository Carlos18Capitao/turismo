import { useState } from "react";
import { GripVertical, Clock, MapPin, Trash2, Edit, Check, Banknote, Plus, ArrowDown, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ItineraryItem, PartnerService, serviceTypeIcons } from "@/types/trip";
import { GeoPointPhotoStrip } from "@/components/trips/GeoPointPhotoStrip";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency";
import { toDateTimeLocalInputValue } from "@/lib/tripCalendarDate";

interface ItineraryBuilderProps {
  items: ItineraryItem[];
  onReorder: (items: ItineraryItem[]) => void;
  onUpdate: (itemId: string, updates: Partial<ItineraryItem>) => void;
  onRemove: (itemId: string) => void;
  onDropService?: (service: PartnerService) => void;
  /** When true, drag/drop, edit/remove and itinerary photos are disabled (e.g. shared trip viewer). */
  readOnly?: boolean;
}

export const ItineraryBuilder = ({
  items,
  onReorder,
  onUpdate,
  onRemove,
  onDropService,
  readOnly = false,
}: ItineraryBuilderProps) => {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Group items by day
  const itemsByDay = items.reduce((acc, item) => {
    if (!acc[item.day]) acc[item.day] = [];
    acc[item.day].push(item);
    return acc;
  }, {} as Record<number, ItineraryItem[]>);

  const days = Object.keys(itemsByDay)
    .map(Number)
    .sort((a, b) => a - b);

  const handleDragStart = (itemId: string) => {
    if (readOnly) return;
    setDraggedItem(itemId);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (readOnly || !draggedItem || draggedItem === targetId) return;

    const draggedIndex = items.findIndex((i) => i.id === draggedItem);
    const targetIndex = items.findIndex((i) => i.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newItems = [...items];
    const [removed] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, removed);

    // Update order numbers
    newItems.forEach((item, index) => {
      item.order = index + 1;
    });

    onReorder(newItems);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  // Handle drop from service panel
  const handleDropZoneDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (readOnly) return;
    setIsDragOver(true);
  };

  const handleDropZoneDragLeave = () => {
    if (readOnly) return;
    setIsDragOver(false);
  };

  const handleDropZoneDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (readOnly) return;
    setIsDragOver(false);
    
    const serviceData = e.dataTransfer.getData("service");
    if (serviceData && onDropService) {
      try {
        const service = JSON.parse(serviceData) as PartnerService;
        onDropService(service);
      } catch (error) {
        console.error("Failed to parse service data", error);
      }
    }
  };

  const getItemTypeColor = (type: ItineraryItem["type"]) => {
    switch (type) {
      case "destination":
        return "bg-primary/10 text-primary border-primary/20";
      case "service":
        return "bg-success/10 text-success border-success/20";
      case "activity":
        return "bg-accent/10 text-accent border-accent/20";
      case "note":
        return "bg-muted text-muted-foreground border-muted";
      default:
        return "";
    }
  };

  return (
    <div 
      className="space-y-4 min-h-[300px]"
      onDragOver={handleDropZoneDragOver}
      onDragLeave={handleDropZoneDragLeave}
      onDrop={handleDropZoneDrop}
    >
      {/* Drop zone indicator */}
      {items.length === 0 && (
        <div 
          className={cn(
            "border-2 border-dashed rounded-xl p-6 text-center transition-all",
            isDragOver 
              ? "border-primary bg-primary/10 scale-[1.02]" 
              : "border-border bg-muted/30"
          )}
        >
          <div className={cn(
            "w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-colors",
            isDragOver ? "bg-primary/20" : "bg-muted"
          )}>
            {isDragOver ? (
              <ArrowDown className="w-8 h-8 text-primary animate-bounce" />
            ) : (
              <Plus className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <p className={cn(
            "font-medium transition-colors",
            isDragOver ? "text-primary" : "text-foreground"
          )}>
            {isDragOver ? "Solte aqui para adicionar!" : "Construa o seu itinerário"}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {isDragOver
              ? "O dia é definido pela província do local do serviço e a respetiva paragem na rota."
              : "Arraste serviços do painel à direita. O dia ajusta-se automaticamente à província."}
          </p>
          
          {!isDragOver && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="text-lg">🏨</span> Hotéis
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <span className="text-lg">🍽️</span> Restaurantes
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <span className="text-lg">🎯</span> Atividades
              </span>
            </div>
          )}
        </div>
      )}

      {/* Items list with drop zone at bottom */}
      {items.length > 0 && (
        <>
          {days.map((day) => (
            <div key={day} className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                  {day}
                </span>
                Dia {day}
              </h3>
              
              <div className="space-y-2 pl-4 border-l-2 border-border ml-4">
                {itemsByDay[day]
                  .sort((a, b) => a.order - b.order)
                  .map((item) => (
                    <div
                      key={item.id}
                      draggable={!readOnly}
                      onDragStart={() => handleDragStart(item.id)}
                      onDragOver={(e) => handleDragOver(e, item.id)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "group flex items-start gap-3 p-3 rounded-lg border transition-all",
                        readOnly ? "cursor-default" : "hover:shadow-md cursor-grab active:cursor-grabbing",
                        getItemTypeColor(item.type),
                        draggedItem === item.id && "opacity-50 scale-95"
                      )}
                    >
                      {!readOnly && (
                      <GripVertical className="w-5 h-5 mt-0.5 text-muted-foreground opacity-50 group-hover:opacity-100" />
                      )}
                      
                      {item.service && (
                        <span className="text-xl">{serviceTypeIcons[item.service.type]}</span>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        {editingItem === item.id && !readOnly ? (
                          <div className="space-y-2">
                            <Input
                              value={item.title}
                              onChange={(e) => onUpdate(item.id, { title: e.target.value })}
                              className="h-8"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] text-muted-foreground">Início</span>
                                <Input
                                  type="datetime-local"
                                  className="h-8 mt-0.5"
                                  value={toDateTimeLocalInputValue(item.startDate)}
                                  onChange={(e) => onUpdate(item.id, { startDate: e.target.value })}
                                />
                              </div>
                              <div>
                                <span className="text-[10px] text-muted-foreground">Fim</span>
                                <Input
                                  type="datetime-local"
                                  className="h-8 mt-0.5"
                                  value={toDateTimeLocalInputValue(item.endDate)}
                                  onChange={(e) => onUpdate(item.id, { endDate: e.target.value })}
                                />
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingItem(null)}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="font-medium truncate">{item.title}</p>
                            {item.description && (
                              <p className="text-sm opacity-80 truncate">{item.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                              {item.startDate && (
                                <span className="flex items-center gap-1 text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  {toDateTimeLocalInputValue(item.startDate).replace("T", " ")}
                                  {item.endDate &&
                                  toDateTimeLocalInputValue(item.endDate) !== toDateTimeLocalInputValue(item.startDate)
                                    ? ` — ${toDateTimeLocalInputValue(item.endDate).replace("T", " ")}`
                                    : ""}
                                </span>
                              )}
                              {item.startTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {item.startTime}
                                </span>
                              )}
                              {item.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {item.location.name}
                                </span>
                              )}
                              {item.cost && (
                                <Badge variant="outline" className="text-xs">
                                  <Banknote className="w-3 h-3 mr-1" />
                                  {formatCurrency(item.cost)}
                                </Badge>
                              )}
                              {item.isBooked && (
                                <Badge className="bg-success/20 text-success text-xs">
                                  Reservado
                                </Badge>
                              )}
                            </div>
                            {item.type === "destination" && item.location && (
                              <GeoPointPhotoStrip
                                compact
                                className="mt-2"
                                readOnly={readOnly}
                                images={item.location.images ?? []}
                                onChange={(next) =>
                                  onUpdate(item.id, {
                                    location: { ...item.location!, images: next },
                                  })
                                }
                              />
                            )}
                          </>
                        )}
                      </div>
                      
                      {!readOnly && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => setEditingItem(item.id)}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => onRemove(item.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          ))}

          {/* Add more drop zone */}
          <div 
            className={cn(
              "border-2 border-dashed rounded-lg p-4 text-center transition-all mt-4",
              isDragOver 
                ? "border-primary bg-primary/10" 
                : "border-border/50 hover:border-border"
            )}
          >
            <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
              {isDragOver ? (
                <>
                  <ArrowDown className="w-4 h-4 text-primary animate-bounce" />
                  <span className="text-primary font-medium">Solte para adicionar</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Arraste mais serviços para aqui
                </>
              )}
            </p>
          </div>
        </>
      )}
    </div>
  );
};
