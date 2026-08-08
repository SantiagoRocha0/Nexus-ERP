import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Package, TrendingUp, TriangleAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { money, shortDate } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({
    meta: [
      { title: "Panel de control | Nexus ERP" },
      { name: "description", content: "Resumen de ventas, facturación e inventario de tu negocio." },
      { property: "og:title", content: "Panel de control | Nexus ERP" },
      { property: "og:description", content: "Indicadores clave de ventas e inventario en Nexus ERP." },
    ],
  }),
  component: Panel,
});

function Stat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ElementType;
}) {
  return (
    <div className="surface-panel p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="size-4 text-primary" />
      </div>
      <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function Panel() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      // Leemos los productos y facturas desde el almacenamiento local
      const savedProducts = localStorage.getItem("demo_products");
      const savedInvoices = localStorage.getItem("demo_invoices");
      
      const products = savedProducts ? JSON.parse(savedProducts) : [];
      const invoices = savedInvoices ? JSON.parse(savedInvoices) : [];
      
      return {
        products,
        invoices,
      };
    },
  });

  const products = data?.products ?? [];
  const invoices = data?.invoices ?? [];
  
  // Calculamos los ingresos sumando el total de las facturas no anuladas
  const revenue = invoices
    .filter((i: any) => i.status !== "anulada")
    .reduce((sum: number, i: any) => sum + Number(i.total), 0);
    
  // Calculamos los productos que están en nivel bajo de stock
  const lowStock = products.filter((p: any) => p.kind === "producto" && Number(p.stock) <= Number(p.min_stock));

  return (
    <AppShell title="Panel de control" description="Estado general de tu operación en tiempo real.">
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando datos...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Ingresos facturados"
              value={money(revenue)}
              hint={`${invoices.length} facturas emitidas`}
              icon={TrendingUp}
            />
            <Stat
              label="Catálogo"
              value={String(products.length)}
              hint={`${products.filter((p: any) => p.kind === "servicio").length} servicios incluidos`}
              icon={Package}
            />
            <Stat
              label="Unidades en stock"
              value={String(products.reduce((s: number, p: any) => s + (Number(p.stock) || 0), 0))}
              hint="Suma de existencias de productos"
              icon={FileText}
            />
            <Stat
              label="Alertas de stock"
              value={String(lowStock.length)}
              hint="Productos en o bajo mínimo"
              icon={TriangleAlert}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="surface-panel p-5 lg:col-span-2">
              <h2 className="font-display text-lg font-semibold">Últimas facturas</h2>
              {invoices.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">Aún no hay facturas emitidas.</p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {invoices.slice(0, 6).map((inv: any) => (
                    <li key={inv.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium">{inv.invoice_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {inv.customer_name} · {shortDate(inv.created_at)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold">{money(Number(inv.total))}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="surface-panel p-5">
              <h2 className="font-display text-lg font-semibold">Reposición sugerida</h2>
              {lowStock.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">Todo el inventario está en niveles sanos.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {lowStock.map((p: any) => (
                    <li key={p.id} className="flex items-center justify-between text-sm">
                      <span className="truncate pr-3">{p.name}</span>
                      <span className="rounded-full bg-warning/20 px-2 py-0.5 text-xs font-medium text-warning-foreground">
                        {p.stock} uds
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}