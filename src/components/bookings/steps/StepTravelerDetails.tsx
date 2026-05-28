import { User, Mail, Phone, Calendar, FileText, Globe } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Traveler } from "@/types/booking";
import { useEffect } from "react";

interface StepTravelerDetailsProps {
  quantity: number;
  travelers: Traveler[];
  onTravelersChange: (travelers: Traveler[]) => void;
}

const createEmptyTraveler = (index: number): Traveler => ({
  id: crypto.randomUUID(),
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  documentType: "passport",
  documentNumber: "",
  nationality: "",
});

export const StepTravelerDetails = ({
  quantity,
  travelers,
  onTravelersChange,
}: StepTravelerDetailsProps) => {
  useEffect(() => {
    if (travelers.length !== quantity) {
      const newTravelers: Traveler[] = [];
      for (let i = 0; i < quantity; i++) {
        newTravelers.push(travelers[i] || createEmptyTraveler(i));
      }
      onTravelersChange(newTravelers);
    }
  }, [quantity, travelers.length]);

  const updateTraveler = (index: number, field: keyof Traveler, value: string) => {
    const updated = [...travelers];
    updated[index] = { ...updated[index], [field]: value };
    onTravelersChange(updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Dados dos Viajantes
        </h2>
        <p className="text-muted-foreground">
          Preencha os dados de cada viajante para a reserva. Campos marcados com * são obrigatórios
          (incluindo telefone, documento e nacionalidade).
        </p>
      </div>

      {travelers.map((traveler, index) => (
        <div
          key={traveler.id}
          className="bg-muted/30 rounded-lg p-6 border border-border"
        >
          <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
            <User className="w-4 h-4" />
            Viajante {index + 1}
            {index === 0 && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                Responsável
              </span>
            )}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={`firstName-${index}`}>Primeiro Nome *</Label>
              <Input
                id={`firstName-${index}`}
                value={traveler.firstName}
                onChange={(e) => updateTraveler(index, "firstName", e.target.value)}
                placeholder="João"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`lastName-${index}`}>Apelido *</Label>
              <Input
                id={`lastName-${index}`}
                value={traveler.lastName}
                onChange={(e) => updateTraveler(index, "lastName", e.target.value)}
                placeholder="Silva"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`email-${index}`} className="flex items-center gap-2">
                <Mail className="w-3 h-3" />
                Email *
              </Label>
              <Input
                id={`email-${index}`}
                type="email"
                value={traveler.email}
                onChange={(e) => updateTraveler(index, "email", e.target.value)}
                placeholder="joao@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`phone-${index}`} className="flex items-center gap-2">
                <Phone className="w-3 h-3" />
                Telefone *
              </Label>
              <Input
                id={`phone-${index}`}
                type="tel"
                value={traveler.phone}
                onChange={(e) => updateTraveler(index, "phone", e.target.value)}
                placeholder="+244 912 345 678"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`dob-${index}`} className="flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                Data de Nascimento *
              </Label>
              <Input
                id={`dob-${index}`}
                type="date"
                value={traveler.dateOfBirth}
                onChange={(e) => updateTraveler(index, "dateOfBirth", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`nationality-${index}`} className="flex items-center gap-2">
                <Globe className="w-3 h-3" />
                Nacionalidade *
              </Label>
              <Input
                id={`nationality-${index}`}
                value={traveler.nationality}
                onChange={(e) => updateTraveler(index, "nationality", e.target.value)}
                placeholder="Angolana"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileText className="w-3 h-3" />
                Tipo de Documento *
              </Label>
              <Select
                value={traveler.documentType}
                onValueChange={(value: "passport" | "id_card") =>
                  updateTraveler(index, "documentType", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="passport">Passaporte</SelectItem>
                  <SelectItem value="id_card">Cartão de Cidadão</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`docNumber-${index}`}>Número do Documento *</Label>
              <Input
                id={`docNumber-${index}`}
                value={traveler.documentNumber}
                onChange={(e) => updateTraveler(index, "documentNumber", e.target.value)}
                placeholder="AB123456"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
