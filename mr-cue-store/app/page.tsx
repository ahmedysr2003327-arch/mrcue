import { Suspense } from "react";
import { connection } from "next/server";
import {
  fetchProductsFromDB,
  fetchOffersFromDB,
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "./lib/store";
import { getAdminSupabase } from "./lib/supabase";
import StorefrontClient from "./components/StorefrontClient";

async function fetchSiteSettings(): Promise<SiteSettings> {
  const supabase = getAdminSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "store_name, logo_url, currency, accent_color, surface_color, banner_text"
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SITE_SETTINGS;
  }

  return {
    store_name: data.store_name || DEFAULT_SITE_SETTINGS.store_name,
    logo_url: data.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
    currency: data.currency || DEFAULT_SITE_SETTINGS.currency,
    accent_color: data.accent_color || DEFAULT_SITE_SETTINGS.accent_color,
    surface_color: data.surface_color || DEFAULT_SITE_SETTINGS.surface_color,
    banner_text: data.banner_text || DEFAULT_SITE_SETTINGS.banner_text,
  };
}

async function ProductsLoader() {
  await connection();

  const [products, offers, settings] = await Promise.all([
    fetchProductsFromDB(),
    fetchOffersFromDB(true),
    fetchSiteSettings(),
  ]);

  return (
    <StorefrontClient
      products={products}
      offers={offers}
      settings={settings}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-screen items-center justify-center bg-[#0d0d0d] text-[#D4AF37]"
          dir="rtl"
        >
          جاري تحميل المنتجات...
        </div>
      }
    >
      <ProductsLoader />
    </Suspense>
  );
}