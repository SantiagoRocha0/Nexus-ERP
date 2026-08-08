export type ProductKind = "producto" | "servicio";
export type MovementType = "entrada" | "salida" | "ajuste";
export type InvoiceStatus = "borrador" | "emitida" | "pagada" | "anulada";

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  kind: ProductKind;
  price: number;
  stock: number;
  min_stock: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface InventoryMovement {
  id: string;
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  reason: string;
  created_at: string;
  products?: { name: string; sku: string } | null;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string | null;
  customer_document: string | null;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  total: number;
  notes: string | null;
  created_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export const TAX_RATE = 0.19;

export const money = (value: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

export const shortDate = (value: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(value));
