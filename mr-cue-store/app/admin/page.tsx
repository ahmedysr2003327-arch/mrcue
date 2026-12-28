import { Suspense } from "react";
import { getAdminSupabase } from "../lib/supabase";
import { isAdminAuthenticated } from "../lib/auth";
import type { Product } from "../lib/store";
import AdminClient, { type SiteSettings } from "./AdminClient";

const DEFAULT_SETTINGS: SiteSettings = {
  store_name: "MR CUE",
  logo_url: "",
  currency: "ج.م",
  accent_color: "#D4AF37",
  surface_color: "#161616",
  banner_text: "",
};

async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = getAdminSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "store_name, logo_url, currency, accent_color, surface_color, banner_text"
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SETTINGS;
  }

  return {
    store_name: data.store_name || DEFAULT_SETTINGS.store_name,
    logo_url: data.logo_url || DEFAULT_SETTINGS.logo_url,
    currency: data.currency || DEFAULT_SETTINGS.currency,
    accent_color: data.accent_color || DEFAULT_SETTINGS.accent_color,
    surface_color: data.surface_color || DEFAULT_SETTINGS.surface_color,
    banner_text: data.banner_text || DEFAULT_SETTINGS.banner_text,
  };
}

async function getProducts(): Promise<Product[]> {
  const supabase = getAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    ...row,
    image: row.image_url || row.image || "",
  })) as Product[];
}

async function AdminContent() {
  const [authenticated, products, settings] = await Promise.all([
    isAdminAuthenticated(),
    getProducts(),
    getSiteSettings(),
  ]);

  return (
    <AdminClient
      isAuthenticated={authenticated}
      initialProducts={products}
      initialSettings={settings}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-screen items-center justify-center bg-[#0d0d0d] text-sm text-[#D4AF37]"
          dir="rtl"
        >
          جاري تحميل لوحة التحكم...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}