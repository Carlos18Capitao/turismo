import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError, API_BASE_URL, apiFetch, getAccessToken } from "@/lib/apiClient";
import { formatDistanceToNow } from "date-fns";
import { pt } from "date-fns/locale";
import { 
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Bell,
  Globe,
  CreditCard,
  Lock,
  Save
} from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const { currentUser, currentRole, getRoleName, me, refreshMe } = useAuth();

  const avatarUrl = useMemo(() => {
    const profile = (me?.profile ?? {}) as Record<string, unknown>;
    return typeof profile.avatarUrl === "string" ? profile.avatarUrl : null;
  }, [me]);

  const apiOrigin = useMemo(() => API_BASE_URL.replace(/\/api\/v1\/?$/i, ""), []);
  const avatarSrc = avatarUrl ? `${apiOrigin}${avatarUrl}` : null;

  const passwordChangedLabel = useMemo(() => {
    const raw = (me as any)?.passwordChangedAt as string | null | undefined;
    if (!raw) return "—";
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "—";
    return `Última alteração há ${formatDistanceToNow(date, { addSuffix: false, locale: pt })}`;
  }, [me]);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    birthDate: '',
    nationality: '',
    passportNumber: '',
    passportExpiry: '',
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    marketingEmails: true,
    language: 'pt',
    currency: 'AOA',
  });

  useEffect(() => {
    // Keep the profile form in sync with the authenticated user.
    // The user data may arrive asynchronously (after /auth/me completes).
    const profile = (me?.profile ?? {}) as Record<string, unknown>;
    const backendPrefs = (me?.preferences ?? {}) as Record<string, unknown>;

    setFormData((prev) => ({
      ...prev,
      name: me?.name ?? currentUser?.name ?? '',
      email: me?.email ?? currentUser?.email ?? '',
      phone: (me?.phone ?? currentUser?.phone ?? '') as string,
      address: String(profile.address ?? prev.address ?? ''),
      birthDate: String(profile.birthDate ?? prev.birthDate ?? ''),
      nationality: String(profile.nationality ?? prev.nationality ?? ''),
      passportNumber: String(profile.passportNumber ?? prev.passportNumber ?? ''),
      passportExpiry: String(profile.passportExpiry ?? prev.passportExpiry ?? ''),
    }));

    setPreferences((prev) => ({
      ...prev,
      emailNotifications: Boolean(backendPrefs.emailNotifications ?? prev.emailNotifications),
      smsNotifications: Boolean(backendPrefs.smsNotifications ?? prev.smsNotifications),
      marketingEmails: Boolean(backendPrefs.marketingEmails ?? prev.marketingEmails),
      language: String(backendPrefs.language ?? prev.language),
      currency: String(backendPrefs.currency ?? prev.currency),
    }));
  }, [me, currentUser]);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true);

      const existingProfile = ((me?.profile ?? {}) as Record<string, unknown>) || {};
      const nextProfile = {
        ...existingProfile,
        address: formData.address || null,
        birthDate: formData.birthDate || null,
        nationality: formData.nationality || null,
        passportNumber: formData.passportNumber || null,
        passportExpiry: formData.passportExpiry || null,
      };

      await apiFetch('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          profile: nextProfile,
        }),
      });

      await refreshMe();
      toast.success('Perfil atualizado com sucesso!');
    } catch (err) {
      const message =
        err instanceof ApiError ? err.body?.message || err.message : err instanceof Error ? err.message : 'Erro ao atualizar perfil';
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setSavingPreferences(true);
      await apiFetch('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ preferences }),
      });
      await refreshMe();
      toast.success('Preferências guardadas com sucesso!');
    } catch (err) {
      const message =
        err instanceof ApiError ? err.body?.message || err.message : err instanceof Error ? err.message : 'Erro ao guardar preferências';
      toast.error(message);
    } finally {
      setSavingPreferences(false);
    }
  };

  const handleAvatarSelected = async (file: File) => {
    try {
      setUploadingAvatar(true);

      const token = getAccessToken();
      if (!token) {
        toast.error("Sessão inválida. Faça login novamente.");
        return;
      }

      const form = new FormData();
      form.append("avatar", file);

      const res = await fetch(`${API_BASE_URL}/auth/me/avatar`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          accept: "application/json",
        },
        body: form,
      });

      const text = await res.text();
      const body = text ? (JSON.parse(text) as unknown) : null;
      if (!res.ok) {
        const message =
          body && typeof body === "object" && (body as any).message
            ? String((body as any).message)
            : `Request failed (${res.status})`;
        throw new ApiError(message, res.status, (body && typeof body === "object" ? (body as any) : null) as any);
      }

      await refreshMe();
      toast.success("Foto atualizada com sucesso!");
    } catch (err) {
      const message =
        err instanceof ApiError ? err.body?.message || err.message : err instanceof Error ? err.message : "Erro ao atualizar foto";
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChangePassword = async () => {
    setPasswordError(null);
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      const msg = 'Preencha a palavra‑passe atual e a nova palavra‑passe.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      const msg = 'A nova palavra‑passe deve ter pelo menos 6 caracteres.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      const msg = 'A confirmação não corresponde à nova palavra‑passe.';
      setPasswordError(msg);
      toast.error(msg);
      return;
    }

    try {
      setChangingPassword(true);
      await apiFetch('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      toast.success('Palavra‑passe alterada com sucesso!');
      setIsPasswordDialogOpen(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      await refreshMe();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.body?.message || err.message : err instanceof Error ? err.message : 'Erro ao alterar palavra‑passe';
      setPasswordError(message);
      toast.error(message);
    } finally {
      setChangingPassword(false);
    }
  };

  const roleColors = {
    admin: 'bg-red-100 text-red-800',
    agent: 'bg-blue-100 text-blue-800',
    client: 'bg-green-100 text-green-800',
  };

  return (
    <div className="h-screen overflow-hidden flex bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">Meu Perfil</h1>
              <p className="text-muted-foreground">
                Gerencie as suas informações pessoais e preferências
              </p>
            </div>

            {/* Profile Header */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt="Foto de perfil"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "";
                        }}
                      />
                    ) : (
                      <span className="text-2xl font-bold text-primary">
                        {currentUser?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold">{currentUser?.name}</h2>
                    <p className="text-muted-foreground">{currentUser?.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className={roleColors[currentRole]}>
                        <Shield className="w-3 h-3 mr-1" />
                        {getRoleName()}
                      </Badge>
                      <Badge variant="outline">
                        <Calendar className="w-3 h-3 mr-1" />
                        Membro desde Jan 2024
                      </Badge>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAvatarSelected(file);
                    }}
                  />
                  <Button
                    variant="outline"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadingAvatar ? "A enviar..." : "Alterar Foto"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="personal" className="space-y-6">
              <TabsList>
                <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
                <TabsTrigger value="travel">Documentos de Viagem</TabsTrigger>
                <TabsTrigger value="preferences">Preferências</TabsTrigger>
                <TabsTrigger value="security">Segurança</TabsTrigger>
              </TabsList>

              {/* Personal Data Tab */}
              <TabsContent value="personal">
                <Card>
                  <CardHeader>
                    <CardTitle>Informações Pessoais</CardTitle>
                    <CardDescription>
                      Atualize os seus dados de contacto
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nome Completo</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Telefone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="birthDate">Data de Nascimento</Label>
                        <Input
                          id="birthDate"
                          type="date"
                          value={formData.birthDate}
                          onChange={(e) => setFormData(prev => ({ ...prev, birthDate: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Morada</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                      />
                    </div>
                    <Button onClick={handleSaveProfile} disabled={savingProfile}>
                      <Save className="w-4 h-4 mr-2" />
                      {savingProfile ? 'A guardar...' : 'Guardar Alterações'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Travel Documents Tab */}
              <TabsContent value="travel">
                <Card>
                  <CardHeader>
                    <CardTitle>Documentos de Viagem</CardTitle>
                    <CardDescription>
                      Mantenha os seus documentos atualizados para facilitar reservas
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nationality">Nacionalidade</Label>
                        <Input
                          id="nationality"
                          value={formData.nationality}
                          onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="passportNumber">Número do Passaporte</Label>
                        <Input
                          id="passportNumber"
                          value={formData.passportNumber}
                          onChange={(e) => setFormData(prev => ({ ...prev, passportNumber: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="passportExpiry">Validade do Passaporte</Label>
                        <Input
                          id="passportExpiry"
                          type="date"
                          value={formData.passportExpiry}
                          onChange={(e) => setFormData(prev => ({ ...prev, passportExpiry: e.target.value }))}
                        />
                      </div>
                    </div>
                    <Button onClick={handleSaveProfile} disabled={savingProfile}>
                      <Save className="w-4 h-4 mr-2" />
                      {savingProfile ? 'A guardar...' : 'Guardar Documentos'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Preferences Tab */}
              <TabsContent value="preferences">
                <Card>
                  <CardHeader>
                    <CardTitle>Preferências</CardTitle>
                    <CardDescription>
                      Personalize a sua experiência
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-medium mb-4 flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        Notificações
                      </h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Notificações por Email</p>
                            <p className="text-sm text-muted-foreground">
                              Receba atualizações sobre as suas reservas
                            </p>
                          </div>
                          <Switch
                            checked={preferences.emailNotifications}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, emailNotifications: checked }))
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Notificações por SMS</p>
                            <p className="text-sm text-muted-foreground">
                              Receba alertas importantes por mensagem
                            </p>
                          </div>
                          <Switch
                            checked={preferences.smsNotifications}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, smsNotifications: checked }))
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Emails de Marketing</p>
                            <p className="text-sm text-muted-foreground">
                              Receba ofertas e promoções exclusivas
                            </p>
                          </div>
                          <Switch
                            checked={preferences.marketingEmails}
                            onCheckedChange={(checked) => 
                              setPreferences(prev => ({ ...prev, marketingEmails: checked }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium mb-4 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Idioma e Moeda
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Idioma</Label>
                          <Input value="Português" disabled />
                        </div>
                        <div className="space-y-2">
                          <Label>Moeda</Label>
                          <Input value="AOA (Akz)" disabled />
                        </div>
                      </div>
                    </div>

                    <Button onClick={handleSavePreferences} disabled={savingPreferences}>
                      <Save className="w-4 h-4 mr-2" />
                      {savingPreferences ? 'A guardar...' : 'Guardar Preferências'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>Segurança</CardTitle>
                    <CardDescription>
                      Gerencie a segurança da sua conta
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Palavra-passe</p>
                          <p className="text-sm text-muted-foreground">
                            {passwordChangedLabel}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" onClick={() => setIsPasswordDialogOpen(true)}>
                        Alterar
                      </Button>
                    </div>

                    <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Alterar palavra‑passe</DialogTitle>
                          <DialogDescription>
                            Por segurança, confirme a sua palavra‑passe atual.
                          </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4">
                          {passwordError ? (
                            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                              {passwordError}
                            </div>
                          ) : null}
                          <div className="space-y-2">
                            <Label htmlFor="currentPassword">Palavra‑passe atual</Label>
                            <Input
                              id="currentPassword"
                              type="password"
                              value={passwordForm.currentPassword}
                              onChange={(e) =>
                                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                              }
                              autoComplete="current-password"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="newPassword">Nova palavra‑passe</Label>
                            <Input
                              id="newPassword"
                              type="password"
                              value={passwordForm.newPassword}
                              onChange={(e) =>
                                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                              }
                              autoComplete="new-password"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirmar nova palavra‑passe</Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              value={passwordForm.confirmPassword}
                              onChange={(e) =>
                                setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                              }
                              autoComplete="new-password"
                            />
                          </div>
                        </div>

                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setIsPasswordDialogOpen(false);
                              setPasswordError(null);
                            }}
                            disabled={changingPassword}
                          >
                            Cancelar
                          </Button>
                          <Button onClick={handleChangePassword} disabled={changingPassword}>
                            {changingPassword ? 'A alterar...' : 'Alterar palavra‑passe'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Autenticação de Dois Fatores</p>
                          <p className="text-sm text-muted-foreground">
                            Adicione uma camada extra de segurança
                          </p>
                        </div>
                      </div>
                      <Button variant="outline">Configurar</Button>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Métodos de Pagamento</p>
                          <p className="text-sm text-muted-foreground">
                            2 cartões guardados
                          </p>
                        </div>
                      </div>
                      <Button variant="outline">Gerir</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
