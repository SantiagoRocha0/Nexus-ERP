import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money, type Product } from "@/lib/erp";
import heroImage from "@/assets/hero-erp.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nexus ERP | Catálogo de productos y servicios" },
      {
        name: "description",
        content:
          "Explora nuestro catálogo de productos tecnológicos y servicios profesionales con precios y disponibilidad actualizados en tiempo real.",
      },
      { property: "og:title", content: "Nexus ERP | Catálogo de productos y servicios" },
      {
        property: "og:description",
        content:
          "Productos tecnológicos, mobiliario y servicios de implementación con stock actualizado al instante.",
      },
    ],
  }),
  component: Catalogo,
});

function Catalogo() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["catalog"],
    queryFn: async () => {
      // 1. Leemos los productos del mismo almacenamiento local
      const saved = localStorage.getItem("demo_products");
      if (saved) {
        const allProducts = JSON.parse(saved);
        // 2. Filtramos para mostrar solo los que estén activos y ordenamos por nombre
        const activeProducts = allProducts.filter((p: any) => p.is_active === true);
        return activeProducts.sort((a: any, b: any) => a.name.localeCompare(b.name)) as Product[];
      }
      return [];
    },
  });

  const categories = useMemo(
    () => ["Todos", ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const filtered = products.filter(
    (p) =>
      (category === "Todos" || p.category === category) &&
      (p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-accent-gradient font-display text-lg font-bold text-accent-foreground">
              N
            </span>
            <span className="font-display text-lg font-semibold">Nexus ERP</span>
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link to="/auth">Acceso al sistema</Link>
          </Button>
        </div>
      </header>

      <section className="relative overflow-hidden bg-hero-gradient text-primary-foreground">
        <img
          src={heroImage}
          alt="Bodega y oficina de Nexus ERP con estanterías organizadas"
          width={1600}
          height={912}
          className="absolute inset-0 size-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Productos y servicios
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight md:text-5xl">
            Todo lo que tu operación necesita, con stock real y precios al día.
          </h1>
          <p className="mt-5 max-w-xl text-primary-foreground/80">
            Nuestro catálogo se alimenta directamente del sistema de inventario: lo que ves
            disponible, existe.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <a href="#catalogo">
                Ver catálogo <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Link to="/auth">Entrar al ERP</Link>
            </Button>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {[
              { icon: PackageCheck, title: "Stock verificado", text: "Existencias sincronizadas con cada venta." },
              { icon: Truck, title: "Entrega ágil", text: "Despachos coordinados desde el mismo sistema." },
              { icon: ShieldCheck, title: "Facturación formal", text: "Documentos con impuestos calculados." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-primary-foreground/20 p-4">
                <f.icon className="size-5 text-accent" />
                <p className="mt-3 font-display font-semibold">{f.title}</p>
                <p className="mt-1 text-sm text-primary-foreground/70">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold">Catálogo</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {filtered.length} ítems disponibles para tu empresa.
            </p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Buscar producto o servicio"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={
                c === category
                  ? "rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
                  : "rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              }
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="mt-10 text-sm text-muted-foreground">Cargando catálogo...</p>
        ) : filtered.length === 0 ? (
          <p className="mt-10 text-sm text-muted-foreground">
            No encontramos ítems con esos criterios.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article key={p.id} className="surface-panel flex flex-col p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {p.category}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{p.sku}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{p.name}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.description}</p>
                <div className="mt-5 flex items-end justify-between">
                  <span className="font-display text-xl font-semibold">{money(Number(p.price))}</span>
                  {p.kind === "servicio" ? (
                    <span className="text-xs font-medium text-primary">Servicio</span>
                  ) : (
                    <span
                      className={
                        p.stock > 0
                          ? "text-xs font-medium text-success"
                          : "text-xs font-medium text-destructive"
                      }
                    >
                      {p.stock > 0 ? `${p.stock} disponibles` : "Agotado"}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Nexus ERP. Productos y servicios empresariales.</p>
          <Link to="/auth" className="underline underline-offset-4">
            Acceso para el equipo
          </Link>
        </div>
      </footer>
    </div>
  );
}