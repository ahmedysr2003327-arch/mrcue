"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Search,
  ShoppingCart,
  Eye,
  Check,
  Truck,
  ShieldCheck,
  Award,
  Headphones,
  ArrowUpDown,
} from "lucide-react";
import OffersMarquee, { type OfferItem } from "./OffersMarquee";
import ProductModal from "./ProductModal";
import CartDrawer, { type CartItem } from "./CartDrawer";
import {
  Product,
  Offer,
  CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  parsePrice,
  getWhatsAppLink,
  getGeneralWhatsAppLink,
} from "../lib/store";
import Footer from "./Footer";

interface StorefrontClientProps {
  products: Product[];
  offers?: Offer[];
  settings?: Partial<SiteSettings> | null;
}

type SortOption = "default" | "price-asc" | "price-desc";
const CART_STORAGE_KEY = "billiards_store_cart_v1";

export default function StorefrontClient({
  products,
  offers,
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
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [logoStatus, setLogoStatus] = useState<"loading" | "loaded" | "error">(
    "loading"
  );

  // Quick-view modal & WhatsApp cart state
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [justAddedId, setJustAddedId] = useState<Product["id"] | null>(null);
  const [cartHydrated, setCartHydrated] = useState<boolean>(false);

  const logoUrl = activeSettings.logo_url.trim();
  const safeProducts = useMemo(
    () => (Array.isArray(products) ? products : []),
    [products]
  );
  useEffect(() => {
  if (typeof window === "undefined") return;

  // منع المتصفح من الرجوع لموضع تمرير قديم عند عمل Refresh
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  // مسح #products لو موجود والرجوع لأعلى الصفحة (الهيرو)
  if (window.location.hash === "#products") {
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (!window.location.hash) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}, []);

const scrollToProducts = () => {
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
};

  useEffect(() => {
    setLogoStatus(logoUrl ? "loading" : "error");
  }, [logoUrl]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validItems = parsed.filter(
            (item): item is CartItem =>
              Boolean(item?.product?.id) && Number(item?.quantity) > 0
          );
          setCartItems(validItems);
        }
      }
    } catch {
      // تجاهل أي خطأ في قراءة التخزين المحلي
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // تجاهل خطأ امتلاء التخزين المحلي
    }
  }, [cartItems, cartHydrated]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });

    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleUpdateCartQty = (productId: Product["id"], delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: Product["id"]) => {
    setCartItems((prev) =>
      prev.filter((item) => item.product.id !== productId)
    );
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = safeProducts.filter((p) => {
      const matchesCategory =
        selectedCategory === "الكل" || p.category === selectedCategory;
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        (p.description ? p.description.toLowerCase().includes(query) : false);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort(
        (a, b) => parsePrice(a.price) - parsePrice(b.price)
      );
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort(
        (a, b) => parsePrice(b.price) - parsePrice(a.price)
      );
    }
    return filtered;
  }, [safeProducts, selectedCategory, searchQuery, sortBy]);

  const featuredProducts = useMemo(
    () => safeProducts.slice(0, 4),
    [safeProducts]
  );

  const accent = activeSettings.accent_color;
  const surface = activeSettings.surface_color;
  const currency = activeSettings.currency;
  const storeName = activeSettings.store_name;

  const offerItems: OfferItem[] = useMemo(() => {
    if (!Array.isArray(offers)) return [];
    return offers.map((offer, idx) => ({
      id: offer.id,
      title: offer.title,
      badge: offer.badge,
      oldPrice: offer.old_price,
      newPrice: offer.new_price,
      image:
        offer.image_url ||
        safeProducts[idx]?.image_url ||
        safeProducts[idx]?.image ||
        logoUrl ||
        "",
    }));
  }, [offers, safeProducts, logoUrl]);

  const consultationLink = getGeneralWhatsAppLink(
    `مرحباً ${storeName}، أحتاج مساعدة في اختيار عصا أو أدوات البلياردو المناسبة لمستواي.`
  );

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

      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b bg-[#0d0d0d]/90 backdrop-blur-md"
        style={{ borderColor: `${accent}33` }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            {logoUrl && logoStatus !== "error" ? (
              <img
                key={`header-${logoUrl}`}
                src={logoUrl}
                alt={`${storeName} Logo`}
                onLoad={() => setLogoStatus("loaded")}
                onError={() => setLogoStatus("error")}
                className="h-11 w-11 shrink-0 rounded-lg border object-cover sm:h-12 sm:w-12"
                style={{ borderColor: `${accent}66` }}
              />
            ) : (
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold sm:h-12 sm:w-12"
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
              <h1
                className="truncate text-lg font-bold tracking-widest sm:text-xl"
                style={{ color: accent }}
              >
                {storeName}
              </h1>
              <p className="truncate text-xs text-gray-400">
                أدوات بلياردو احترافية
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="#products"
              className="hidden rounded-xl border px-4 py-2 text-sm font-semibold transition hover:bg-white/10 sm:inline-flex"
              style={{
                borderColor: `${accent}99`,
                color: accent,
              }}
            >
              تصفح المنتجات
            </a>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold text-black transition hover:opacity-90"
              style={{ backgroundColor: accent }}
              aria-label="فتح سلة الطلبات"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">السلة</span>
              {cartCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-black px-1 text-xs font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-14 text-center md:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${accent}55 0%, transparent 60%)`,
          }}
        />
        <div className="relative mx-auto max-w-4xl">
          {logoUrl && logoStatus !== "error" ? (
            <img
              key={`hero-${logoUrl}`}
              src={logoUrl}
              alt={storeName}
              onLoad={() => setLogoStatus("loaded")}
              onError={() => setLogoStatus("error")}
              className="mx-auto mb-6 h-32 w-32 rounded-2xl border object-cover shadow-[0_0_45px_rgba(212,175,55,0.2)] sm:h-36 sm:w-36"
              style={{ borderColor: `${accent}66` }}
            />
          ) : (
            <div
              className="mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-2xl border text-3xl font-extrabold shadow-[0_0_45px_rgba(212,175,55,0.2)] sm:h-36 sm:w-36"
              style={{
                backgroundColor: surface,
                borderColor: `${accent}66`,
                color: accent,
              }}
            >
              {storeName}
            </div>
          )}

          <h2 className="mb-4 text-3xl leading-tight font-extrabold md:text-5xl">
            فخامة اللعب تبدأ مع{" "}
            <span style={{ color: accent }}>{storeName}</span>
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
            تصفح أحدث عصي البلياردو، الكرات الأصلية، والإكسسوارات الاحترافية.
            أضف اختياراتك للسلة أو اطلب استشارة فورية عبر واتساب.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#products"
              className="rounded-xl px-6 py-3 text-sm font-extrabold text-black transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              تصفح جميع المنتجات
            </a>
            <a
              href={consultationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4 text-green-400" />
              استشارة مجانية لاختيار عصاتك
            </a>
          </div>

          {/* Trust Bar */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
            {[
           { icon: Truck, label: "شحن لجميع المحافظات" },
  { icon: ShieldCheck, label: "تغليف آمن وفحص قبل الشحن" },
  { icon: Award, label: "خامات أصلية مضمونة" },
  { icon: Headphones, label: "دعم لاختيار الوزن والمقاس" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 px-3 py-4 text-center"
                style={{ backgroundColor: `${surface}cc` }}
              >
                <Icon className="h-5 w-5" style={{ color: accent }} />
                <span className="text-xs font-semibold text-gray-200">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offers Marquee */}
      <OffersMarquee
        offers={offerItems}
        accentColor={accent}
        surfaceColor={surface}
        currency={currency}
      />

      {/* Featured New Arrivals */}
      {featuredProducts.length > 0 && (
        <section
          id="featured"
          className="border-b bg-[#121212] py-12"
          style={{ borderColor: `${accent}26` }}
        >
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: `${accent}1a`,
                    color: accent,
                  }}
                >
                  وصل حديثاً
                </span>
                <h3 className="mt-2 text-2xl font-extrabold">أحدث المنتجات</h3>
              </div>
              <a
                href="#products"
                className="text-sm font-semibold transition hover:underline"
                style={{ color: accent }}
              >
                عرض الكل ←
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => {
                const imgSrc = product.image_url || product.image || "";
                const isJustAdded = justAddedId === product.id;

                return (
                  <div
                    key={`featured-${product.id}`}
                    className="group overflow-hidden rounded-2xl border transition hover:-translate-y-1"
                    style={{
                      backgroundColor: surface,
                      borderColor: `${accent}33`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="relative block h-48 w-full overflow-hidden bg-black text-right"
                    >
                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      )}
                      <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-medium text-white opacity-90 backdrop-blur-sm transition group-hover:opacity-100">
                        <Eye className="h-3.5 w-3.5" style={{ color: accent }} />
                        التفاصيل
                      </span>
                    </button>

                    <div className="p-4">
                      <span className="text-xs" style={{ color: accent }}>
                        {product.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="mt-1 block w-full truncate text-right text-base font-bold text-white transition hover:opacity-80"
                      >
                        {product.name}
                      </button>
                      <p
                        className="mt-1.5 text-lg font-extrabold"
                        style={{ color: accent }}
                      >
                        {product.price} {currency}
                      </p>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, 1)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold text-black transition hover:opacity-90"
                          style={{ backgroundColor: accent }}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="h-4 w-4" />
                              تمت الإضافة
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-4 w-4" />
                              أضف للسلة
                            </>
                          )}
                        </button>

                        <a
                          href={getWhatsAppLink(product)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="طلب مباشر عبر واتساب"
                          aria-label={`طلب ${product.name} عبر واتساب`}
                          className="flex items-center justify-center rounded-xl bg-green-600 px-3 text-white transition hover:bg-green-500"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Main Products Catalog */}
      <section
        id="products"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-14"
      >
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-2xl font-bold" style={{ color: accent }}>
              تصفح حسب الفئة
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              اضغط على أي منتج لعرض التفاصيل أو أضفه مباشرة إلى سلة واتساب
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="w-full rounded-full border border-white/15 py-2 pr-10 pl-4 text-sm text-white outline-none transition focus:border-white/40"
                style={{ backgroundColor: surface }}
              />
            </div>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="ترتيب المنتجات"
                className="w-full appearance-none rounded-full border border-white/15 py-2 pr-9 pl-6 text-sm text-white outline-none transition focus:border-white/40 sm:w-auto"
                style={{ backgroundColor: surface }}
              >
                <option value="default">الترتيب الافتراضي</option>
                <option value="price-asc">السعر: الأقل أولاً</option>
                <option value="price-desc">السعر: الأعلى أولاً</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {["الكل", ...CATEGORIES].map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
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
          <div className="rounded-2xl border border-white/10 py-14 text-center">
            <p className="text-gray-400">لا توجد منتجات مطابقة لبحثك حالياً.</p>
            {(selectedCategory !== "الكل" || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("الكل");
                  setSearchQuery("");
                }}
                className="mt-4 rounded-xl px-4 py-2 text-xs font-bold text-black"
                style={{ backgroundColor: accent }}
              >
                عرض جميع المنتجات
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const imgSrc = product.image_url || product.image || "";
              const isJustAdded = justAddedId === product.id;

              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 transition hover:border-white/25"
                  style={{ backgroundColor: surface }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="relative block h-52 w-full overflow-hidden bg-black text-right"
                  >
                    {imgSrc && (
                      <img
                        src={imgSrc}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      <Eye className="h-3.5 w-3.5" style={{ color: accent }} />
                      عرض التفاصيل
                    </span>
                  </button>

                  <div className="p-4">
                    <span className="text-xs" style={{ color: accent }}>
                      {product.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="mt-1 block w-full truncate text-right font-semibold text-white transition hover:opacity-80"
                    >
                      {product.name}
                    </button>
                    <p
                      className="mt-2 text-lg font-bold"
                      style={{ color: accent }}
                    >
                      {product.price} {currency}
                    </p>

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product, 1)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold text-black transition hover:opacity-90"
                        style={{ backgroundColor: accent }}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="h-4 w-4" />
                            تمت الإضافة
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-4 w-4" />
                            أضف للسلة
                          </>
                        )}
                      </button>

                      <a
                        href={getWhatsAppLink(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="اطلب مباشرة عبر واتساب"
                        aria-label={`طلب ${product.name} عبر واتساب`}
                        className="flex items-center justify-center rounded-xl bg-green-600 px-3 text-white transition hover:bg-green-500"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Footer
        settings={activeSettings}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Floating WhatsApp Consultation Button */}
      <a
        href={consultationLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل واتساب للاستشارة"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-green-600 px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:bg-green-500"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">محتار؟ اسألنا واتساب</span>
      </a>

      {/* Quick View Modal */}
      <ProductModal
        product={activeProduct}
        currency={currency}
        accentColor={accent}
        surfaceColor={surface}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* WhatsApp Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        storeName={storeName}
        currency={currency}
        accentColor={accent}
        surfaceColor={surface}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}