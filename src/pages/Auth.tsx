import { useMemo, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail, Plane, UserPlus } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/apiClient";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function errorToMessage(err: unknown) {
  if (err instanceof ApiError) return err.body?.message || err.message;
  if (err instanceof Error) return err.message;
  return "Ocorreu um erro inesperado.";
}

export default function Auth() {
  const { isAuthenticated, login, register, forgotPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = useMemo(() => {
    const from = (location.state as { from?: string } | null)?.from;
    return typeof from === "string" && from.startsWith("/") ? from : "/";
  }, [location.state]);

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  async function onLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      if (!remember) {
        // Keep behavior simple: if "remember" is off, remove token on tab close (best-effort)
        window.addEventListener(
          "beforeunload",
          () => localStorage.removeItem("access_token"),
          { once: true },
        );
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(errorToMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function onRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError("Indique o seu nome.");
      return;
    }
    if (password.length < 6) {
      setError("A palavra‑passe deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As palavras‑passe não coincidem.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: trimmedName,
        email: trimmedEmail.toLowerCase(),
        password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(errorToMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function onForgotPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await forgotPassword({ email: forgotEmail.trim() });
      toast.success("Pedido enviado", {
        description: "Se o email existir, irá receber instruções para recuperar a palavra‑passe.",
      });
      setForgotOpen(false);
      setForgotEmail("");
    } catch (err) {
      toast.error("Não foi possível enviar", { description: errorToMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-muted/20 px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            <Plane className="w-5 h-5" />
          </div>
          <div className="text-center">
            <div className="text-xl font-semibold">SisTur</div>
            <div className="text-sm text-muted-foreground">Sistema de Gestão de Turismo</div>
          </div>
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-4">
            <CardTitle>Acesso</CardTitle>
            <CardDescription>Entre com as suas credenciais para continuar.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "register")}>
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="login">Entrar</TabsTrigger>
                <TabsTrigger value="register">Criar Conta</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertTitle>Não foi possível entrar</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <form className="space-y-4" onSubmit={onLoginSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="ex: nome@empresa.com"
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Palavra-passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-muted-foreground select-none">
                      <Checkbox
                        checked={remember}
                        onCheckedChange={(v) => setRemember(Boolean(v))}
                        disabled={submitting}
                      />
                      Lembrar-me
                    </label>
                    <Button
                      type="button"
                      variant="link"
                      className="px-0 h-auto"
                      onClick={() => {
                        setForgotEmail(email.trim());
                        setForgotOpen(true);
                      }}
                      disabled={submitting}
                    >
                      Esqueceu a palavra-passe?
                    </Button>
                  </div>

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? "A entrar..." : "Entrar"}
                  </Button>
                </form>

                <div className="my-5 flex items-center gap-3">
                  <Separator className="flex-1" />
                  <div className="text-xs text-muted-foreground">Ou continue com</div>
                  <Separator className="flex-1" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button type="button" variant="outline" disabled title="SSO ainda não configurado">
                    Google
                  </Button>
                  <Button type="button" variant="outline" disabled title="SSO ainda não configurado">
                    Apple
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="register" className="mt-4">
                {error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertTitle>Não foi possível criar conta</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <form className="space-y-4" onSubmit={onRegisterSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      placeholder="O seu nome"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={submitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        placeholder="ex: nome@empresa.com"
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Palavra‑passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="register-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="••••••••"
                        className="pl-10"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirmar palavra‑passe</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={submitting}
                    />
                  </div>

                  <Button type="submit" className="w-full gap-2" disabled={submitting}>
                    <UserPlus className="w-4 h-4" />
                    {submitting ? "A criar..." : "Criar Conta"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {forgotOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm px-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md rounded-lg bg-background border shadow-lg p-5">
              <div className="mb-1 text-lg font-semibold">Recuperar palavra‑passe</div>
              <div className="mb-4 text-sm text-muted-foreground">
                Vamos enviar instruções se o email existir no sistema.
              </div>

              <form className="space-y-4" onSubmit={onForgotPasswordSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="forgot-email">Email</Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="ex: nome@empresa.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    disabled={submitting}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setForgotOpen(false)}
                    disabled={submitting}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "A enviar..." : "Enviar"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

