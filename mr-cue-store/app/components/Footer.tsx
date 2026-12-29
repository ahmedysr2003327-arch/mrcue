"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, MapPin, Phone, Clock } from "lucide-react";
import {
  CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
  getGeneralWhatsAppLink,
} from "../lib/store";

interface FooterProps {
  settings?: Partial<SiteSettings> | null;
  onSelectCategory?: (category: string) => void;
}

export default function Footer({ settings, onSelectCategory }: FooterProps) {
  const [year, setYear] = useState<number>(2026);
  const [logoStatus, setLogoStatus] = useState<"loading" | "loaded" | "error">(
    "loading"
  );

  const activeSettings: SiteSettings = {
    store_name: settings?.store_name || DEFAULT_SITE_SETTINGS.store_name,
    logo_url: settings?.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
    currency: settings?.currency || DEFAULT_SITE_SETTINGS.currency,
    accent_color: settings?.accent_color || DEFAULT_SITE_SETTINGS.accent_color,
    surface_color:
      settings?.surface_color || DEFAULT_SITE_SETTINGS.surface_color,
    banner_text: settings?.banner_text || DEFAULT_SITE_SETTINGS.banner_text,
  };

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    setLogoStatus(activeSettings.logo_url.trim() ? "loading" : "error");
  }, [activeSettings.logo_url]);

  const logoUrl = activeSettings.logo_url.trim();
  const accent = activeSettings.accent_color;
  const storeName = activeSettings.store_name;

  const handleCategoryClick = (category: string) => {
    if (onSelectCategory) {
      onSelectCategory(category);
      const productsEl = document.getElementById("products");
      productsEl?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer
      className="border-t bg-[#080808] pt-14 pb-8 text-gray-300"
      dir="rtl"
      style={{ borderColor: `${accent}33` }}
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-3">
              {logoUrl && logoStatus !== "error" ? (
                <img
                  key={logoUrl}
                  src={logoUrl}
                  alt={storeName}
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
              <div className="min-w-0">
                <h3
                  className="truncate text-xl font-bold tracking-widest"
                  style={{ color: accent }}
                >
                  {storeName}
                </h3>
                <p className="truncate text-xs text-gray-400">
                  أدوات بلياردو احترافية
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              وجهتك الأولى لعصي البلياردو، الكرات الأصلية، والطاولات والإكسسوارات
              الاحترافية بأعلى جودة وأفضل سعر.
            </p>
          </div>

          {/* Categories */}
          <div className="min-w-0">
            <h4 className="mb-4 font-bold" style={{ color: accent }}>
              الأقسام والفئات
            </h4>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  {onSelectCategory ? (
                    <button
                      type="button"
                      onClick={() => handleCategoryClick(cat)}
                      className="text-gray-400 transition hover:text-white"
                    >
                      {cat}
                    </button>
                  ) : (
                    <Link
                      href="/#products"
                      className="text-gray-400 transition hover:text-white"
                    >
                      {cat}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="min-w-0">
            <h4 className="mb-4 font-bold" style={{ color: accent }}>
              روابط سريعة
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-gray-400 transition hover:text-white"
                >
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link
                  href="/#offers"
                  className="text-gray-400 transition hover:text-white"
                >
                  أقوى العروض
                </Link>
              </li>
              <li>
                <Link
                  href="/#featured"
                  className="text-gray-400 transition hover:text-white"
                >
                  أحدث المنتجات
                </Link>
              </li>
              <li>
                <Link
                  href="/#products"
                  className="text-gray-400 transition hover:text-white"
                >
                  كل المنتجات
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="min-w-0">
            <h4 className="mb-4 font-bold" style={{ color: accent }}>
              تواصل معنا
            </h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Phone
                  className="h-4 w-4 shrink-0"
                  style={{ color: accent }}
                />
                <a
                  href="tel:+201007712634"
                  dir="ltr"
                  className="transition hover:text-white"
                >
                  +20 100 771 2634
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: accent }}
                />
                <span className="break-words">مصر - شحن لجميع المحافظات</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: accent }}
                />
                <span className="break-words">
                  يومياً من 12 ظهراً حتى 12 منتصف الليل
                </span>
              </li>
            </ul>
            <a
              href={getGeneralWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">تواصل واتساب الآن</span>
            </a>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-500">
          © {year} {storeName}. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}