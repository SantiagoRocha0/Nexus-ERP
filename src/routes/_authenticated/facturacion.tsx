import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TAX_RATE, money, shortDate } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/facturacion")({
  head: () => ({
    meta: [
      { title: "Facturación | Nexus ERP" },
      {
        name: "description",
        content: "Emite facturas con impuestos, descuenta stock y consulta el histórico de ventas.",
      },
      { property: "og:title", content: "Facturación | Nexus ERP" },
      { property: "og:description", content: "Emisión y seguimiento de facturas en Nexus ERP." },
    ],
  }),
  component: Facturacion,
});

interface Line {
  product_id: string;
  quantity: number;
}

function Facturacion() {
  const queryClient = useQueryClient();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerDocument, setCustomerDocument] = useState("");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<Line[]>([{ product_id: "", quantity: 1 }]);

  // 1. Leer productos sincronizados
  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const saved = localStorage.getItem("demo_products");
      if (saved) return JSON.parse(saved);
      return [];
    },
  });

  // 2. Leer facturas desde memoria
  const { data: invoices = [] } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const saved = localStorage.getItem("demo_invoices");
      if (saved) return JSON.parse(saved);
      return [];
    },
  });

 const byId = new Map<string, any>(products.map((p: any) => [p.id, p]));
  const validLines = lines.filter((l) => l.product_id && l.quantity > 0);
 const subtotal = validLines.reduce(
    (sum, l) => sum + Number(byId.get(l.product_id)?.price || 0) * l.quantity,
    0,
  );
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  const emit = useMutation({
    mutationFn: async () => {
      const invoiceNumber = `F-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const newInvoice = {
        id: `inv-${Date.now()}`,
        invoice_number: invoiceNumber,
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim() || null,
        customer_document: customerDocument.trim() || null,
        subtotal,
        tax,
        total,
        notes: notes.trim() || null,
        status: "emitida",
        created_at: new Date().toISOString(),
      };

      // Guardar factura
      const updatedInvoices = [newInvoice, ...invoices];
      localStorage.setItem("demo_invoices", JSON.stringify(updatedInvoices));

      // Lógica transaccional: Descontar stock y generar movimientos
      let currentProducts = [...products];
      let currentMovements = JSON.parse(localStorage.getItem("demo_movements") || "[]");

      validLines.forEach((line) => {
        const productIndex = currentProducts.findIndex((p: any) => p.id === line.product_id);
        if (productIndex !== -1) {
          const product = currentProducts[productIndex];
          
          if (product.kind === "producto") {
            // Restar stock
            currentProducts[productIndex].stock = Math.max(0, Number(product.stock) - line.quantity);
            
            // Crear registro de movimiento
            currentMovements.unshift({
              id: `mov-${Date.now()}-${product.id}`,
              product_id: product.id,
              movement_type: "salida",
              quantity: line.quantity,
              reason: `Venta - Factura ${invoiceNumber}`,
              created_at: new Date().toISOString(),
              products: { name: product.name, sku: product.sku },
            });
          }
        }
      });

      localStorage.setItem("demo_products", JSON.stringify(currentProducts));
      localStorage.setItem("demo_movements", JSON.stringify(currentMovements));

      return newInvoice;
    },
    onSuccess: (invoice) => {
      toast.success(`Factura ${invoice.invoice_number} emitida`);
      setCustomerName("");
      setCustomerEmail("");
      setCustomerDocument("");
      setNotes("");
      setLines([{ product_id: "", quantity: 1 }]);
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["movements"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const markPaid = useMutation({
    mutationFn: async (id: string) => {
      const updatedInvoices = invoices.map((inv: any) => 
        inv.id === id ? { ...inv, status: "pagada" } : inv
      );
      localStorage.setItem("demo_invoices", JSON.stringify(updatedInvoices));
    },
    onSuccess: () => {
      toast.success("Factura marcada como pagada");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AppShell
      title="Facturación"
      description="Emite facturas y descuenta automáticamente las existencias vendidas."
    >
      <div className="grid gap-6 xl:grid-cols-5">
        <form
          className="surface-panel space-y-5 p-5 xl:col-span-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (validLines.length === 0) {
              toast.error("Agrega al menos un ítem a la factura");
              return;
            }
            emit.mutate();
          }}
        >
          <h2 className="font-display text-lg font-semibold">Nueva factura</h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-1">
              <Label htmlFor="cn">Cliente</Label>
              <Input
                id="cn"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ce">Correo</Label>
              <Input
                id="ce"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cd">Documento</Label>
              <Input
                id="cd"
                value={customerDocument}
                onChange={(e) => setCustomerDocument(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>Ítems</Label>
            {lines.map((line, index) => (
              <div key={index} className="flex gap-2">
                <div className="min-w-0 flex-1">
                  <Select
                    value={line.product_id}
                    onValueChange={(v) =>
                      setLines(lines.map((l, i) => (i === index ? { ...l, product_id: v } : l)))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona producto o servicio" />
                    </SelectTrigger>
                    <SelectContent>
                      {products
                        .filter((p: any) => p.is_active)
                        .map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} — {money(Number(p.price))}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  type="number"
                  min="1"
                  className="w-20"
                  value={line.quantity}
                  onChange={(e) =>
                    setLines(
                      lines.map((l, i) =>
                        i === index ? { ...l, quantity: Number(e.target.value) || 1 } : l,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setLines(lines.filter((_, i) => i !== index))}
                  disabled={lines.length === 1}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLines([...lines, { product_id: "", quantity: 1 }])}
            >
              <Plus className="size-4" /> Agregar ítem
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="rounded-lg bg-muted p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-muted-foreground">IVA (19%)</span>
              <span>{money(tax)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 font-display text-base font-semibold">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={emit.isPending}>
            {emit.isPending ? "Emitiendo..." : "Emitir factura"}
          </Button>
        </form>

        <div className="surface-panel overflow-x-auto xl:col-span-2">
          <h2 className="p-5 pb-0 font-display text-lg font-semibold">Facturas emitidas</h2>
          {invoices.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">Aún no hay facturas registradas.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv: any) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <span className="font-mono text-xs">{inv.invoice_number}</span>
                      <p className="text-[11px] text-muted-foreground">{shortDate(inv.created_at)}</p>
                    </TableCell>
                    <TableCell>{inv.customer_name}</TableCell>
                    <TableCell className="text-right">{money(Number(inv.total))}</TableCell>
                    <TableCell className="text-right">
                      {inv.status === "pagada" ? (
                        <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
                          Pagada
                        </span>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => markPaid.mutate(inv.id)}>
                          Marcar pagada
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AppShell>
  );
}