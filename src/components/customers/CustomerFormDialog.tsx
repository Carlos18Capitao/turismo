import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Customer, CustomerSegment } from "@/types/customer";
import type { CustomerWritePayload } from "@/services/customersApi";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CustomerFormDialogProps {
  customer?: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (customer: CustomerWritePayload) => void | Promise<void>;
}

export const CustomerFormDialog = ({
  customer,
  open,
  onOpenChange,
  onSave,
}: CustomerFormDialogProps) => {
  const [formData, setFormData] = useState<Partial<Customer>>({});
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    if (!open) return;
    setPassword("");
    setConfirmPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setFormData({
      firstName: customer?.firstName || "",
      lastName: customer?.lastName || "",
      email: customer?.email || "",
      phone: customer?.phone || "",
      dateOfBirth: customer?.dateOfBirth || "",
      nationality: customer?.nationality || "",
      passportNumber: customer?.passportNumber || "",
      address: customer?.address || {
        street: "",
        city: "",
        postalCode: "",
        country: "Portugal",
      },
      segment: customer?.segment || "new",
      preferences: customer?.preferences || {
        preferredDestinations: [],
        preferredProductTypes: [],
        travelStyle: "budget",
        communicationPreference: "email",
        newsletter: true,
      },
      notes: customer?.notes || "",
      totalBookings: customer?.totalBookings || 0,
      totalSpent: customer?.totalSpent || 0,
      averageRating: customer?.averageRating || 0,
      loyaltyPoints: customer?.loyaltyPoints || 0,
    });
  }, [customer, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customer) {
      if (password.length < 6) {
        toast.error("A password deve ter pelo menos 6 caracteres.");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("As passwords não coincidem.");
        return;
      }
      await onSave({ ...formData, password });
      onOpenChange(false);
      return;
    }

    const payload: CustomerWritePayload = { ...formData };
    if (!customer.userId) {
      if (newPassword.length < 6) {
        toast.error("Defina uma password de pelo menos 6 caracteres para criar a conta no portal.");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        toast.error("As passwords não coincidem.");
        return;
      }
      payload.password = newPassword;
    } else if (newPassword.length > 0 || confirmNewPassword.length > 0) {
      if (newPassword.length < 6) {
        toast.error("A nova password deve ter pelo menos 6 caracteres.");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        toast.error("As passwords não coincidem.");
        return;
      }
      payload.password = newPassword;
    }

    await onSave(payload);
    onOpenChange(false);
  };

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address!, [field]: value },
    }));
  };

  const updatePreferences = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences!, [field]: value },
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {customer ? "Editar Cliente" : "Novo Cliente"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="personal" className="mt-4">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
              <TabsTrigger value="portal">Portal</TabsTrigger>
              <TabsTrigger value="address">Morada</TabsTrigger>
              <TabsTrigger value="preferences">Preferências</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nome *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apelido *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Data de Nascimento</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationality">Nacionalidade</Label>
                  <Input
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="passportNumber">Nº Passaporte</Label>
                  <Input
                    id="passportNumber"
                    value={formData.passportNumber}
                    onChange={(e) => updateField("passportNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="segment">Segmento</Label>
                  <Select
                    value={formData.segment}
                    onValueChange={(value) => updateField("segment", value as CustomerSegment)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">Novo</SelectItem>
                      <SelectItem value="occasional">Ocasional</SelectItem>
                      <SelectItem value="frequent">Frequente</SelectItem>
                      <SelectItem value="vip">VIP</SelectItem>
                      <SelectItem value="inactive">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  rows={3}
                />
              </div>
            </TabsContent>

            <TabsContent value="portal" className="space-y-4 mt-4">
              {!customer ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Defina a password de acesso ao portal do cliente (obrigatório para novos registos).
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar password *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    {customer.userId
                      ? "Altere a password de login no portal quando necessário."
                      : "Este cliente ainda não tem conta no portal. Defina uma password para criar o acesso."}
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">
                      {customer.userId ? "Nova password (opcional)" : "Password para criar conta *"}
                    </Label>
                    <Input
                      id="newPassword"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required={!customer.userId}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmNewPassword">
                      {customer.userId ? "Confirmar nova password" : "Confirmar password *"}
                    </Label>
                    <Input
                      id="confirmNewPassword"
                      type="password"
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      required={!customer.userId}
                    />
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="address" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="street">Morada</Label>
                <Input
                  id="street"
                  value={formData.address?.street}
                  onChange={(e) => updateAddress("street", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Cidade</Label>
                  <Input
                    id="city"
                    value={formData.address?.city}
                    onChange={(e) => updateAddress("city", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Código Postal</Label>
                  <Input
                    id="postalCode"
                    value={formData.address?.postalCode}
                    onChange={(e) => updateAddress("postalCode", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">País</Label>
                <Input
                  id="country"
                  value={formData.address?.country}
                  onChange={(e) => updateAddress("country", e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="preferences" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="travelStyle">Estilo de Viagem</Label>
                <Select
                  value={formData.preferences?.travelStyle}
                  onValueChange={(value) => updatePreferences("travelStyle", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="luxury">Luxo</SelectItem>
                    <SelectItem value="budget">Económico</SelectItem>
                    <SelectItem value="adventure">Aventura</SelectItem>
                    <SelectItem value="family">Família</SelectItem>
                    <SelectItem value="business">Negócios</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="communicationPreference">Canal de Comunicação Preferido</Label>
                <Select
                  value={formData.preferences?.communicationPreference}
                  onValueChange={(value) => updatePreferences("communicationPreference", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="phone">Telefone</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="newsletter">Subscrever Newsletter</Label>
                <Switch
                  id="newsletter"
                  checked={formData.preferences?.newsletter}
                  onCheckedChange={(checked) => updatePreferences("newsletter", checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialRequests">Pedidos Especiais</Label>
                <Textarea
                  id="specialRequests"
                  value={formData.preferences?.specialRequests}
                  onChange={(e) => updatePreferences("specialRequests", e.target.value)}
                  rows={3}
                />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {customer ? "Guardar Alterações" : "Criar Cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
