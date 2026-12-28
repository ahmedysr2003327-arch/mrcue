"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import {
  Product,
  CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  getWhatsAppLink,
} from "../lib/store";
import Footer from "./Footer";

interface StorefrontClientProps {
  products: Product[];
  settings?: Partial<SiteSettings> | null;
}

export default function StorefrontClient({
  products,
  settings,
}: StorefrontClientProps) {
  const activeSettings: SiteSettings = {
    store_name: settings?.store_name || DEFAULT_SITE_SETTINGS.store_name,
    logo_url: settings?.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
    currency: settings?.currency || DEFAULT_SITE_SETTINGS.currency,
    accent_color: settings?.accent_color || DEFAULT_SITE_SETTINGS.accent_color,
    surface_color:
      settings?.surface_color || DEFAULT_SITE_SETTINGS.surface_color,
    banner_text: settings?.banner_text || DEFAULT_SITE_SETTINGS.banner_text,
  };

  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [logoStatus, setLogoStatus] = useState<"loading" | "loaded" | "error">(
    "loading"
  );

  const logoUrl = activeSettings.logo_url.trim();

  useEffect(() => {
    setLogoStatus(logoUrl ? "loading" : "error");
  }, [logoUrl]);

  const safeProducts = Array.isArray(products) ? products : [];

  const filteredProducts = safeProducts.filter((p) => {
    const matchesCategory =
      selectedCategory === "الكل" || p.category === selectedCategory;
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const repeatedGroup =
    safeProducts.length > 0 && safeProducts.length < 4
      ? [...safeProducts, ...safeProducts, ...safeProducts]
      : safeProducts;

  const accent = activeSettings.accent_color;
  const surface = activeSettings.surface_color;
  const currency = activeSettings.currency;
  const storeName = activeSettings.store_name;

  return (
    <div
      className="flex min-h-screen flex-col bg-[#0d0d0d] text-white"
      dir="rtl"
    >
      {activeSettings.banner_text && (
        <div
          className="px-4 py-2 text-center text-xs font-semibold text-black sm:text-sm"
          style={{ backgroundColor: accent }}
        >
          {activeSettings.banner_text}
        </div>
      )}

      <header
        className="sticky top-0 z-50 border-b bg-[#0d0d0d]/90 backdrop-blur-md"
        style={{ borderColor: `${accent}33` }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {logoUrl && logoStatus !== "error" ? (
              <img
                key={`header-${logoUrl}`}
                src={logoUrl}
                alt={`${storeName} Logo`}
                onLoad={() => setLogoStatus("loaded")}
                onError={() => setLogoStatus("error")}
                className="h-12 w-12 shrink-0 rounded-lg border object-cover"
                style={{ borderColor: `${accent}66` }}
              />
            ) : (
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold"
                style={{
                  borderColor: `${accent}66`,
                  color: accent,
                  backgroundColor: `${accent}14`,
                }}
              >
                {storeName.slice(0, 2)}
              </div>
            )}
            <div>
              <h1
                className="text-xl font-bold tracking-widest"
                style={{ color: accent }}
              >
                {storeName}
              </h1>
              <p className="text-xs text-gray-400">أدوات بلياردو احترافية</p>
            </div>
          </div>

          <a
            href="#products"
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:text-black"
            style={{
              borderColor: `${accent}99`,
              color: accent,
            }}
          >
            تصفح المنتجات
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-12 text-center">
        {logoUrl && logoStatus !== "error" ? (
          <img
            key={`hero-${logoUrl}`}
            src={logoUrl}
            alt={storeName}
            onLoad={() => setLogoStatus("loaded")}
            onError={() => setLogoStatus("error")}
            className="mx-auto mb-6 h-36 w-36 rounded-2xl border object-cover shadow-[0_0_40px_rgba(212,175,55,0.15)]"
            style={{ borderColor: `${accent}4d` }}
          />
        ) : (
          <div
            className="mx-auto mb-6 flex h-36 w-36 items-center justify-center rounded-2xl border text-3xl font-extrabold shadow-[0_0_40px_rgba(212,175,55,0.15)]"
            style={{
              backgroundColor: surface,
              borderColor: `${accent}4d`,
              color: accent,
            }}
          >
            {storeName}
          </div>
        )}
        <h2 className="mb-3 text-3xl font-bold md:text-5xl">
          فخامة اللعب تبدأ مع <span style={{ color: accent }}>{storeName}</span>
        </h2>
        <p className="mx-auto max-w-xl text-gray-400">
          تصفح أحدث عصي البلياردو، الكرات الأصلية، والإكسسوارات الاحترافية،
          واطلب مباشرة عبر واتساب.
        </p>
      </section>

      {repeatedGroup.length > 0 && (
        <section
          className="overflow-hidden border-y bg-[#141414] py-8"
          style={{ borderColor: `${accent}33` }}
        >
          <div className="mb-5 text-center">
            <span
              className="rounded-full px-4 py-1 text-xs font-semibold"
              style={{
                backgroundColor: `${accent}1a`,
                color: accent,
              }}
            >
              أحدث المنتجات
            </span>
          </div>

          <div className="marquee-fade overflow-hidden" dir="ltr">
            <div className="marquee-track">
              {[0, 1].map((groupIndex) => (
                <div key={`group-${groupIndex}`} className="flex shrink-0">
                  {repeatedGroup.map((product, idx) => {
                    const imgSrc = product.image_url || product.image || "";
                    return (
                      <div
                        key={`g${groupIndex}-${product.id}-${idx}`}
                        className="shrink-0 pr-6"
                      >
                        <div
                          dir="rtl"
                          className="group w-72 overflow-hidden rounded-2xl border transition"
                          style={{
                            backgroundColor: surface,
                            borderColor: `${accent}33`,
                          }}
                        >
                          <div className="h-48 overflow-hidden bg-black">
                            <img
                              src={imgSrc}
                              alt={product.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                            />
                          </div>
                          <div className="p-4">
                            <span
                              className="text-xs"
                              style={{ color: accent }}
                            >
                              {product.category}
                            </span>
                            <h3 className="mt-1 truncate text-lg font-semibold">
                              {product.name}
                            </h3>
                            <p
                              className="mt-1 text-xl font-bold"
                              style={{ color: accent }}
                            >
                              {product.price} {currency}
                            </p>
                            <a
                              href={getWhatsAppLink(product)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500"
                            >
                              <MessageCircle className="h-4 w-4" />
                              اطلب عبر واتساب
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section
        id="products"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-14"
      >
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h3 className="text-2xl font-bold" style={{ color: accent }}>
            تصفح حسب الفئة
          </h3>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="w-full rounded-full border border-white/15 py-2 pr-10 pl-4 text-sm text-white outline-none transition"
              style={{ backgroundColor: surface }}
            />
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {["الكل", ...CATEGORIES].map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full px-5 py-2 text-sm font-medium transition"
                style={
                  isSelected
                    ? { backgroundColor: accent, color: "#000" }
                    : {
                        backgroundColor: surface,
                        color: "#d1d5db",
                        border: "1px solid rgba(255,255,255,0.15)",
                      }
                }
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <p className="py-12 text-center text-gray-400">
            لا توجد منتجات مطابقة لبحثك حالياً.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const imgSrc = product.image_url || product.image || "";
              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 transition"
                  style={{ backgroundColor: surface }}
                >
                  <div className="h-52 overflow-hidden bg-black">
                    <img
                      src={imgSrc}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-xs" style={{ color: accent }}>
                      {product.category}
                    </span>
                    <h4 className="mt-1 truncate font-semibold">
                      {product.name}
                    </h4>
                    <p
                      className="mt-2 text-lg font-bold"
                      style={{ color: accent }}
                    >
                      {product.price} {currency}
                    </p>
                    <a
                      href={getWhatsAppLink(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-sm font-bold text-black transition hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      تواصل واتساب
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Footer settings={activeSettings} />
    </div>
  );
}