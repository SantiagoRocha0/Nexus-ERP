import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { money, type ProductKind } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/productos")({
  head: () => ({
    meta: [
      { title: "Productos y servicios | Nexus ERP" },
      {
        name: "description",
        content: "Crea, edita y publica los productos y servicios que ofrece tu empresa.",
      },
      { property: "og:title", content: "Productos y servicios | Nexus ERP" },
      { property: "og:description", content: "Administración del catálogo comercial en Nexus ERP." },
    ],
  }),
  component: Productos,
});

const emptyForm = {
  sku: "",
  name: "",
  description: "",
  category: "General",
  kind: "producto" as ProductKind,
  price: "0",
  stock: "0",
  min_stock: "0",
  is_active: true,
};

// Productos iniciales de demostración
const initialProducts: any[] = [
  {
    id: "1",
    sku: "PRD-001",
    name: "MacBook Pro 14\"",
    description: "Laptop de alto rendimiento",
    category: "Tecnología",
    kind: "producto",
    price: 4200000,
    stock: 12,
    min_stock: 3,
    is_active: true,
  },
  {
    id: "2",
    sku: "PRD-002",
    name: "Monitor UltraWide 34\"",
    description: "Pantalla curva para productividad",
    category: "Tecnología",
    kind: "producto",
    price: 1850000,
    stock: 8,
    min_stock: 2,
    is_active: true,
  },
  {
    id: "3",
    sku: "SRV-001",
    name: "Implementación ERP",
    description: "Servicio de consultoría y despliegue",
    category: "Servicios",
    kind: "servicio",
    price: 3200000,
    stock: 0,
    min_stock: 0,
    is_active: true,
  },
];

function Productos() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  
  // Inicializamos leyendo de localStorage para que no se borren al recargar
  const [products, setProducts] = useState<any[]>(() => {
    const saved = localStorage.getItem("demo_products");
    if (saved) return JSON.parse(saved);
    return initialProducts;
  });

  function handleSave(e: React.FormEvent) {
    e.preventDefault();

    const payload: any = {
      id: editing ? editing.id : `prd-${Date.now()}`,
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim() || "General",
      kind: form.kind,
      price: Number(form.price) || 0,
      stock: form.kind === "servicio" ? 0 : Number(form.stock) || 0,
      min_stock: form.kind === "servicio" ? 0 : Number(form.min_stock) || 0,
      is_active: form.is_active,
    };

    let updatedProducts;
    if (editing) {
      updatedProducts = products.map((p) => (p.id === editing.id ? payload : p));
      toast.success("Producto actualizado exitosamente");
    } else {
      updatedProducts = [payload, ...products];
      toast.success("Producto creado exitosamente");
    }

    // Actualizamos el estado y guardamos en memoria del navegador
    setProducts(updatedProducts);
    localStorage.setItem("demo_products", JSON.stringify(updatedProducts));

    setOpen(false);
    setEditing(null);
    setForm({ ...emptyForm });
  }

  function handleRemove(id: string) {
    const updatedProducts = products.filter((p) => p.id !== id);
    setProducts(updatedProducts);
    localStorage.setItem("demo_products", JSON.stringify(updatedProducts));
    toast.success("Producto eliminado");
  }

  function startEdit(p: any) {
    setEditing(p);
    setForm({
      sku: p.sku,
      name: p.name,
      description: p.description,
      category: p.category,
      kind: p.kind,
      price: String(p.price),
      stock: String(p.stock),
      min_stock: String(p.min_stock),
      is_active: p.is_active,
    });
    setOpen(true);
  }

  return (
    <AppShell
      title="Productos y servicios"
      description="Todo lo que vendes, en un único catálogo conectado al inventario."
    >
      <div className="mb-4 flex justify-end">
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) {
              setEditing(null);
              setForm({ ...emptyForm });
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4" /> Nuevo ítem
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar ítem" : "Nuevo ítem"}</DialogTitle>
            </DialogHeader>
            <form className="space-y-4" onSubmit={handleSave}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select
                    value={form.kind}
                    onValueChange={(v) => setForm({ ...form, kind: v as ProductKind })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="producto">Producto</SelectItem>
                      <SelectItem value="servicio">Servicio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Descripción</Label>
                <Textarea
                  id="desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cat">Categoría</Label>
                  <Input
                    id="cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Precio</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
              </div>
              {form.kind === "producto" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock inicial</Label>
                    <Input
                      id="stock"
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min">Stock mínimo</Label>
                    <Input
                      id="min"
                      type="number"
                      min="0"
                      value={form.min_stock}
                      onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                    />
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  id="active"
                  type="checkbox"
                  className="size-4 accent-[var(--primary)]"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                <Label htmlFor="active">Visible en el catálogo público</Label>
              </div>
              <DialogFooter>
                <Button type="submit">Guardar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="surface-panel overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Precio</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                <TableCell>
                  <span className="font-medium">{p.name}</span>
                  {!p.is_active && (
                    <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px] uppercase text-muted-foreground">
                      oculto
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{p.category}</TableCell>
                <TableCell className="capitalize text-muted-foreground">{p.kind}</TableCell>
                <TableCell className="text-right">{money(Number(p.price))}</TableCell>
                <TableCell className="text-right">
                  {p.kind === "servicio" ? "—" : p.stock}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => startEdit(p)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleRemove(p.id)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}