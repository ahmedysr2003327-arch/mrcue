import { getPublicSupabase } from "./supabase";

export interface Product {
  id: string;
  name: string;
  price: string;
  category: string;
  image: string;
}

export const WHATSAPP_NUMBER = "201000000000"; // ضع رقم الواتساب الخاص بك بكود الدولة بدون +

export const CATEGORIES = [
  "عصي (Cues)",
  "كرات",
  "إكسسوارات",
  "طاولات",
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "عصا بلياردو كربون احترافية",
    price: "4,500",
    category: "عصي (Cues)",
    image: "https://images.unsplash.com/photo-1589254065878-42c9da997008?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "2",
    name: "طقم كرات أراميث أصلي",
    price: "3,200",
    category: "كرات",
    image: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "3",
    name: "شنطة عصا جلد فاخر",
    price: "1,850",
    category: "إكسسوارات",
    image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "4",
    name: "طباشير بلياردو احترافي (Chalk)",
    price: "350",
    category: "إكسسوارات",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=600&auto=format&fit=crop",
  },
];

export function parsePrice(price: string): number {
  return Number(price.replace(/[^0-9.]/g, "")) || 0;
}

export function getWhatsAppLink(product: Product) {
  const message = `مرحباً MR CUE، أريد الاستفسار وطلب المنتج:\n- الاسم: ${product.name}\n- السعر: ${product.price} جنيه`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getGeneralWhatsAppLink() {
  const message = `مرحباً MR CUE، أريد الاستفسار عن أدوات البلياردو المتاحة لديكم.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function fetchProductsFromDB(): Promise<Product[]> {
  try {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return DEFAULT_PRODUCTS;
    }

    const supabase = getPublicSupabase();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, price, category, image_url")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return DEFAULT_PRODUCTS;
    }

    return data.map((row) => ({
      id: String(row.id),
      name: row.name,
      price: row.price,
      category: row.category,
      image: row.image_url,
    }));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}