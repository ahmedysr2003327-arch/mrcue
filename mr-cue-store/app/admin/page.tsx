import { Suspense } from "react";
import { connection } from "next/server";
import { getAdminSupabase } from "../lib/supabase";
import { isAdminAuthenticated } from "../lib/auth";
import {
  DEFAULT_SITE_SETTINGS,
  fetchOffersFromDB,
  fetchProductsFromDB,
  type SiteSettings,
} from "../lib/store";
import AdminClient from "./AdminClient";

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

async function AdminContent() {
  await connection();

  const [authenticated, settings] = await Promise.all([
    isAdminAuthenticated(),
    getSiteSettings(),
  ]);

  const [products, offers] = authenticated
    ? await Promise.all([fetchProductsFromDB(), fetchOffersFromDB(false)])
    : [[], []];

  return (
    <AdminClient
      isAuthenticated={authenticated}
      initialProducts={products}
      initialOffers={offers}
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