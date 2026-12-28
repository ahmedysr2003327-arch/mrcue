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
    created_at: row.created_at,
  }));
}

export function getWhatsAppLink(product: Product): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201007712634";
  const text = `مرحباً، أرغب في الاستفسار عن المنتج: ${product.name} (${product.price})`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function getGeneralWhatsAppLink(message?: string): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201007712634";
  const text = message || "مرحباً، أرغب في الاستفسار عن منتجات متجر MR CUE";
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}