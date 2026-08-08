import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { shortDate, type MovementType } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/inventario")({
  head: () => ({
    meta: [
      { title: "Control de inventario | Nexus ERP" },
      {
        name: "description",
        content: "Registra entradas, salidas y ajustes de stock con trazabilidad completa.",
      },
      { property: "og:title", content: "Control de inventario | Nexus ERP" },
      { property: "og:description", content: "Movimientos y niveles de stock actualizados al instante." },
    ],
  }),
  component: Inventario,
});

function Inventario() {
  const queryClient = useQueryClient();
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<MovementType>("entrada");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");

  // 1. Leemos los productos desde la memoria local
  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const saved = localStorage.getItem("demo_products");
      if (saved) return JSON.parse(saved);
      return [];
    },
  });

  // 2. Leemos los movimientos desde la memoria local
  const { data: movements = [] } = useQuery({
    queryKey: ["movements"],
    queryFn: async () => {
      const saved = localStorage.getItem("demo_movements");
      if (saved) return JSON.parse(saved);
      return [];
    },
  });

  // 3. Registramos el movimiento localmente y actualizamos el stock
  const register = useMutation({
    mutationFn: async () => {
      const targetProduct = products.find((p: any) => p.id === productId);
      if (!targetProduct) throw new Error("Producto no encontrado");

      const qty = Math.max(1, Number(quantity) || 1);

      // Creamos el registro del movimiento
      const newMovement = {
        id: `mov-${Date.now()}`,
        product_id: productId,
        movement_type: type,
        quantity: qty,
        reason: reason.trim(),
        created_at: new Date().toISOString(),
        products: { name: targetProduct.name, sku: targetProduct.sku },
      };

      // Guardamos el historial
      const updatedMovements = [newMovement, ...movements];
      localStorage.setItem("demo_movements", JSON.stringify(updatedMovements));

      // Calculamos el nuevo stock según el tipo de movimiento
      const updatedProducts = products.map((p: any) => {
        if (p.id === productId) {
          let newStock = Number(p.stock) || 0;
          if (type === "entrada") newStock += qty;
          if (type === "salida") newStock = Math.max(0, newStock - qty);
          if (type === "ajuste") newStock = qty;
          return { ...p, stock: newStock };
        }
        return p;
      });

      // Actualizamos los productos
      localStorage.setItem("demo_products", JSON.stringify(updatedProducts));
    },
    onSuccess: () => {
      toast.success("Movimiento registrado");
      setQuantity("1");
      setReason("");
      setProductId("");
      // Recargamos las tablas visualmente
      queryClient.invalidateQueries({ queryKey: ["movements"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const stockables = products.filter((p: any) => p.kind === "producto");

  return (
    <AppShell
      title="Control de inventario"
      description="Cada movimiento ajusta el stock del producto automáticamente."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <form
          className="surface-panel h-fit space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!productId) {
              toast.error("Selecciona un producto");
              return;
            }
            register.mutate();
          }}
        >
          <h2 className="font-display text-lg font-semibold">Nuevo movimiento</h2>
          <div className="space-y-2">
            <Label>Producto</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un producto" />
              </SelectTrigger>
              <SelectContent>
                {stockables.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.stock})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={type} onValueChange={(v) => setType(v as MovementType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">Entrada</SelectItem>
                <SelectItem value="salida">Salida</SelectItem>
                <SelectItem value="ajuste">Ajuste (fijar stock)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="qty">Cantidad</Label>
            <Input
              id="qty"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo</Label>
            <Input
              id="reason"
              placeholder="Compra a proveedor, merma, conteo físico..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={register.isPending}>
            {register.isPending ? "Registrando..." : "Registrar movimiento"}
          </Button>
        </form>

        <div className="space-y-6 lg:col-span-2">
          <div className="surface-panel overflow-x-auto">
            <h2 className="p-5 pb-0 font-display text-lg font-semibold">Existencias actuales</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Mínimo</TableHead>
                  <TableHead className="text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stockables.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-right">{p.stock}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{p.min_stock}</TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          p.stock <= p.min_stock
                            ? "rounded-full bg-destructive/15 px-2 py-0.5 text-xs font-medium text-destructive"
                            : "rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success"
                        }
                      >
                        {p.stock <= p.min_stock ? "Reponer" : "Disponible"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="surface-panel overflow-x-auto">
            <h2 className="p-5 pb-0 font-display text-lg font-semibold">Historial de movimientos</h2>
            {movements.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">Todavía no hay movimientos.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead>Motivo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.map((m: any) => (
                    <TableRow key={m.id}>
                      <TableCell className="text-muted-foreground">{shortDate(m.created_at)}</TableCell>
                      <TableCell>{m.products?.name ?? "—"}</TableCell>
                      <TableCell className="capitalize">{m.movement_type}</TableCell>
                      <TableCell className="text-right">{m.quantity}</TableCell>
                      <TableCell className="text-muted-foreground">{m.reason || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}