import { getAdminSupabase } from "./supabase";

export const CATEGORIES = [
  "عصي بلياردو",
  "كرات بلياردو",
  "إكسسوارات",
  "طباشير وجلدات",
] as const;

export type Product = {
  id: string;
  name: string;
  price: string;
  category: string;
  image: string;
  image_url?: string | null;
  description?: string | null;
  created_at?: string;
};

export type Offer = {
  id: string;
  title: string;
  badge: string;
  old_price: string;
  new_price: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
};

export type SiteSettings = {
  store_name: string;
  logo_url: string;
  currency: string;
  accent_color: string;
  surface_color: string;
  banner_text: string;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  store_name: "MR CUE",
  logo_url: "",
  currency: "ج.م",
  accent_color: "#D4AF37",
  surface_color: "#161616",
  banner_text: "",
};

export function parsePrice(price: string | number): number {
  if (typeof price === "number") return Number.isFinite(price) ? price : 0;
  const cleaned = String(price).replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export async function fetchProductsFromDB(): Promise<Product[]> {
  const supabase = getAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("Supabase Fetch Products Error:", error);
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ""),
    price: String(row.price ?? ""),
    category: String(row.category ?? ""),
    image: String(row.image_url || row.image || ""),
    image_url: row.image_url ?? row.image ?? null,
    description: row.description ? String(row.description) : null,
    created_at: row.created_at,
  }));
}

export async function fetchOffersFromDB(onlyActive = true): Promise<Offer[]> {
  const supabase = getAdminSupabase();
  let query = supabase
    .from("offers")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (onlyActive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error || !data) {
    console.error("Supabase Fetch Offers Error:", error);
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ""),
    badge: String(row.badge ?? "عرض خاص"),
    old_price: String(row.old_price ?? ""),
    new_price: String(row.new_price ?? ""),
    image_url: String(row.image_url ?? ""),
    is_active: Boolean(row.is_active ?? true),
    sort_order: Number(row.sort_order ?? 0),
    created_at: row.created_at,
  }));
}

export function getWhatsAppLink(product: Product, quantity = 1): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201007712634";
  const qtyPart = quantity > 1 ? ` - الكمية: ${quantity}` : "";
  const text = `مرحباً، أرغب في طلب المنتج: ${product.name} (${product.price})${qtyPart}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function getGeneralWhatsAppLink(message?: string): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201007712634";
  const text = message || "مرحباً، أرغب في الاستفسار عن منتجات متجر MR CUE";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}