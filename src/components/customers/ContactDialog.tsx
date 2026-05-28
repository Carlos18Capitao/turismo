import { useState } from "react";
import { Customer, InteractionType } from "@/types/customer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail, Phone, MessageSquare, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ContactDialogProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSendMessage: (interaction: {
    customerId: string;
    type: InteractionType;
    subject: string;
    description: string;
    handledBy: string;
    date: string;
    resolved: boolean;
  }) => void;
}

export const ContactDialog = ({
  customer,
  open,
  onOpenChange,
  onSendMessage,
}: ContactDialogProps) => {
  const { toast } = useToast();
  const [contactType, setContactType] = useState<InteractionType>("email");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  if (!customer) return null;

  const handleSend = () => {
    if (!subject.trim() || !message.trim()) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor preencha o assunto e a mensagem.",
        variant: "destructive",
      });
      return;
    }

    onSendMessage({
      customerId: customer.id,
      type: contactType,
      subject,
      description: message,
      handledBy: "Admin",
      date: new Date().toISOString().split("T")[0],
      resolved: false,
    });

    toast({
      title: "Mensagem enviada",
      description: `${contactType === "email" ? "Email" : contactType === "sms" ? "SMS" : "Mensagem"} enviado com sucesso para ${customer.firstName} ${customer.lastName}.`,
    });

    setSubject("");
    setMessage("");
    onOpenChange(false);
  };

  const getIcon = () => {
    switch (contactType) {
      case "email":
        return <Mail className="w-5 h-5" />;
      case "sms":
        return <MessageSquare className="w-5 h-5" />;
      case "phone":
        return <Phone className="w-5 h-5" />;
      default:
        return <Mail className="w-5 h-5" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getIcon()}
            Contactar {customer.firstName} {customer.lastName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tipo de Contacto</Label>
            <Select
              value={contactType}
              onValueChange={(value) => setContactType(value as InteractionType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email ({customer.email})
                  </div>
                </SelectItem>
                <SelectItem value="sms">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    SMS ({customer.phone})
                  </div>
                </SelectItem>
                <SelectItem value="phone">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Chamada Telefónica
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Assunto *</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex: Confirmação de Reserva"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Mensagem *</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escreva a sua mensagem..."
              rows={6}
            />
          </div>

          {contactType === "email" && (
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
              <strong>Nota:</strong> O email será enviado para {customer.email}
            </div>
          )}

          {contactType === "sms" && (
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
              <strong>Nota:</strong> O SMS será enviado para {customer.phone}. Limite de 160 caracteres.
              <div className="mt-1">
                Caracteres: {message.length}/160
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSend}>
            <Send className="w-4 h-4 mr-2" />
            Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
