import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acceso al sistema | Nexus ERP" },
      { name: "description", content: "Inicia sesión en Nexus ERP." },
    ],
  }),
  component: AuthPage,
});

const DEMO_USER = {
  email: "admin@empresa.com",
  password: "admin1234",
  name: "Carlos Rocha (Admin)",
};

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (email === DEMO_USER.email && password === DEMO_USER.password) {
      localStorage.setItem("demo_auth", "true");
      localStorage.setItem("user_email", email);
      localStorage.setItem("user_role", "admin");
      
      toast.success(`Bienvenido, ${DEMO_USER.name}`);
      setLoading(false);
      navigate({ to: "/panel", replace: true });
    } else {
      setLoading(false);
      toast.error("Credenciales incorrectas. Prueba con admin@empresa.com / admin1234");
    }
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    localStorage.setItem("demo_auth", "true");
    localStorage.setItem("user_email", email);
    localStorage.setItem("user_role", email.includes("viewer") ? "viewer" : "admin");

    toast.success("Cuenta registrada correctamente");
    setLoading(false);
    navigate({ to: "/panel", replace: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-hero-gradient p-12 text-primary-foreground lg:flex">
        <Link to="/" className="font-display text-xl font-semibold">
          Nexus ERP
        </Link>
        <div>
          <h2 className="font-display text-4xl font-semibold leading-tight">
            Un solo sistema para vender, facturar y controlar tu inventario.
          </h2>
        </div>
        <p className="text-xs text-primary-foreground/60">Acceso restringido al personal autorizado</p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl font-semibold">Acceso al sistema</h1>

          <Tabs defaultValue="login" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
              <TabsTrigger value="signup">Crear cuenta</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={signIn} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Correo</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@empresa.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Verificando..." : "Ingresar"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={signUp} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre completo</Label>
                  <Input
                    id="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Carlos Rocha"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email2">Correo</Label>
                  <Input
                    id="email2"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password2">Contraseña</Label>
                  <Input
                    id="password2"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creando..." : "Crear cuenta"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}