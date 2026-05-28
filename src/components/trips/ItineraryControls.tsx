import { useEffect, useState } from "react";
import { Plus, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ItineraryItem } from "@/types/trip";
import { calendarDateTimeRangeForTripDay } from "@/lib/tripItineraryDates";

interface ItineraryControlsProps {
  existingDays: number[];
  onAddDay: () => void;
  onAddStop: (item: Omit<ItineraryItem, "id">) => void;
  activeDay: number;
  onActiveDayChange: (day: number) => void;
  totalItems: number;
  /** Data de início da viagem (YYYY-MM-DD) para preencher datas dos novos itens. */
  tripStartDate: string;
  readOnly?: boolean;
}

export const ItineraryControls = ({
  existingDays,
  onAddDay,
  onAddStop,
  activeDay,
  onActiveDayChange,
  tripStartDate,
  readOnly = false,
}: ItineraryControlsProps) => {
  const [isStopDialogOpen, setIsStopDialogOpen] = useState(false);
  
  const [stopForm, setStopForm] = useState({
    title: "",
    description: "",
    day: activeDay.toString(),
    startTime: "",
    type: "destination" as ItineraryItem["type"],
  });

  // Keep the dialog's day selection synced with the globally active day.
  // If the user explicitly changes the day in the dialog, we also update activeDay.
  useEffect(() => {
    setStopForm((prev) => ({ ...prev, day: activeDay.toString() }));
  }, [activeDay]);

  const handleAddStop = () => {
    if (!stopForm.title.trim()) return;

    const dayNum = parseInt(stopForm.day, 10);
    const { startDate, endDate } = calendarDateTimeRangeForTripDay(tripStartDate, dayNum);

    onAddStop({
      day: dayNum,
      order: 999, // Will be recalculated
      type: stopForm.type,
      title: stopForm.title,
      description: stopForm.description || undefined,
      startTime: stopForm.startTime || undefined,
      startDate,
      endDate,
      isBooked: false,
    });

    // Reset form but keep the current day selection
    setStopForm({
      title: "",
      description: "",
      day: stopForm.day, // Keep the same day for convenience
      startTime: "",
      type: "destination",
    });
    setIsStopDialogOpen(false);
  };

  const maxDay = existingDays.length > 0 ? Math.max(...existingDays) : 0;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Add Day Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={onAddDay}
        disabled={readOnly}
        className="gap-1.5 text-xs"
      >
        <Calendar className="w-3.5 h-3.5" />
        Dia {maxDay + 1}
      </Button>

      {/* Add Stop Dialog */}
      <Dialog open={isStopDialogOpen} onOpenChange={setIsStopDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" disabled={readOnly}>
            <MapPin className="w-3.5 h-3.5" />
            Paragem
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Paragem ao Itinerário</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="stop-title">Nome da Paragem *</Label>
              <Input
                id="stop-title"
                placeholder="Ex: Visita ao Mercado do Kinaxixi"
                value={stopForm.title}
                onChange={(e) =>
                  setStopForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stop-day">Dia</Label>
                <Select
                  value={stopForm.day}
                  onValueChange={(value) => {
                    setStopForm((prev) => ({ ...prev, day: value }));
                    const parsed = Number.parseInt(value, 10);
                    if (!Number.isNaN(parsed)) onActiveDayChange(parsed);
                  }}
                >
                  <SelectTrigger id="stop-day">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(existingDays.length > 0 ? existingDays : [1]).map((day) => (
                      <SelectItem key={day} value={day.toString()}>
                        Dia {day}
                      </SelectItem>
                    ))}
                    {maxDay > 0 && (
                      <SelectItem value={(maxDay + 1).toString()}>
                        Dia {maxDay + 1} (novo)
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stop-type">Tipo</Label>
                <Select
                  value={stopForm.type}
                  onValueChange={(value) =>
                    setStopForm((prev) => ({
                      ...prev,
                      type: value as ItineraryItem["type"],
                    }))
                  }
                >
                  <SelectTrigger id="stop-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="destination">📍 Destino</SelectItem>
                    <SelectItem value="activity">🎯 Atividade</SelectItem>
                    <SelectItem value="note">📝 Nota</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stop-time">Hora (opcional)</Label>
              <Input
                id="stop-time"
                type="time"
                value={stopForm.startTime}
                onChange={(e) =>
                  setStopForm((prev) => ({ ...prev, startTime: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stop-description">Descrição (opcional)</Label>
              <Textarea
                id="stop-description"
                placeholder="Detalhes sobre esta paragem..."
                value={stopForm.description}
                onChange={(e) =>
                  setStopForm((prev) => ({ ...prev, description: e.target.value }))
                }
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsStopDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleAddStop}
                disabled={!stopForm.title.trim()}
              >
                <Plus className="w-4 h-4 mr-1" />
                Adicionar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};