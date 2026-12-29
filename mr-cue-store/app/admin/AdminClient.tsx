"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Upload,
  Trash2,
  Package,
  Tags,
  TrendingUp,
  LogOut,
  Lock,
  Palette,
  Save,
  ImageIcon,
  LayoutGrid,
  Flame,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";
import {
  CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  type Offer,
  type Product,
  type SiteSettings,
  parsePrice,
} from "../lib/store";
import {
  loginAdmin,
  logoutAdmin,
  createProductWithImage,
  deleteProductById,
  updateSiteSettings,
  createOfferWithImage,
  deleteOfferById,
  toggleOfferActive,
} from "../actions/products";

export type { SiteSettings };

type AdminTab = "products" | "offers" | "settings";

export default function AdminClient({
  isAuthenticated,
  initialProducts,
  initialOffers = [],
  initialSettings,
}: {
  isAuthenticated: boolean;
  initialProducts: Product[];
  initialOffers?: Offer[];
  initialSettings?: Partial<SiteSettings> | null;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("products");

  // Auth states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Products states
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const productFileInputRef = useRef<HTMLInputElement>(null);

  // Offers states
  const [offers, setOffers] = useState<Offer[]>(initialOffers);
  const [offerTitle, setOfferTitle] = useState("");
  const [offerBadge, setOfferBadge] = useState("عرض خاص");
  const [offerOldPrice, setOfferOldPrice] = useState("");
  const [offerNewPrice, setOfferNewPrice] = useState("");
  const [offerSortOrder, setOfferSortOrder] = useState("0");
  const [offerIsActive, setOfferIsActive] = useState(true);
  const [offerFile, setOfferFile] = useState<File | null>(null);
  const [offerPreview, setOfferPreview] = useState("");
  const [offerMsg, setOfferMsg] = useState("");
  const [offerIsError, setOfferIsError] = useState(false);
  const [savingOffer, setSavingOffer] = useState(false);
  const [busyOfferId, setBusyOfferId] = useState<string | null>(null);
  const offerFileInputRef = useRef<HTMLInputElement>(null);

  // Settings states
  const [storeName, setStoreName] = useState(
    initialSettings?.store_name || DEFAULT_SITE_SETTINGS.store_name
  );
  const [currency, setCurrency] = useState(
    initialSettings?.currency || DEFAULT_SITE_SETTINGS.currency
  );
  const [accentColor, setAccentColor] = useState(
    initialSettings?.accent_color || DEFAULT_SITE_SETTINGS.accent_color
  );
  const [surfaceColor, setSurfaceColor] = useState(
    initialSettings?.surface_color || DEFAULT_SITE_SETTINGS.surface_color
  );
  const [bannerText, setBannerText] = useState(
    initialSettings?.banner_text || DEFAULT_SITE_SETTINGS.banner_text
  );
  const [existingLogoUrl, setExistingLogoUrl] = useState(
    initialSettings?.logo_url || DEFAULT_SITE_SETTINGS.logo_url
  );
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    setOffers(initialOffers);
  }, [initialOffers]);

  useEffect(() => {
    if (!initialSettings) return;
    setStoreName(initialSettings.store_name || DEFAULT_SITE_SETTINGS.store_name);
    setCurrency(initialSettings.currency || DEFAULT_SITE_SETTINGS.currency);
    setAccentColor(
      initialSettings.accent_color || DEFAULT_SITE_SETTINGS.accent_color
    );
    setSurfaceColor(
      initialSettings.surface_color || DEFAULT_SITE_SETTINGS.surface_color
    );
    setBannerText(
      initialSettings.banner_text || DEFAULT_SITE_SETTINGS.banner_text
    );
    setExistingLogoUrl(
      initialSettings.logo_url || DEFAULT_SITE_SETTINGS.logo_url
    );
  }, [initialSettings]);

  const activeLogoSrc = logoPreview || existingLogoUrl;

  const readPreview = (
    selected: File | null,
    setter: (val: string) => void
  ) => {
    if (!selected) {
      setter("");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setter(String(reader.result || ""));
    reader.readAsDataURL(selected);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    const res = await loginAdmin(email, password);
    setLoggingIn(false);

    if (!res.ok) {
      setAuthError(res.error || "خطأ في تسجيل الدخول");
      return;
    }
    router.refresh();
  };

  const handleLogout = async () => {
    await logoutAdmin();
    router.refresh();
  };

  if (!isAuthenticated) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#0d0d0d] px-4 text-white"
        dir="rtl"
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border p-8"
          style={{
            backgroundColor: surfaceColor,
            borderColor: `${accentColor}4d`,
          }}
        >
          <div className="mb-6 flex items-center gap-3">
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={storeName}
                className="h-12 w-12 rounded-xl border border-white/10 object-contain p-1"
              />
            ) : (
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: `${accentColor}26`,
                  color: accentColor,
                }}
              >
                <Lock className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold" style={{ color: accentColor }}>
                دخول الإدارة
              </h1>
              <p className="text-xs text-gray-400">{storeName} Dashboard</p>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني"
              className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-3 outline-none focus:border-white/40"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور"
              className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-3 outline-none focus:border-white/40"
            />
          </div>

          {authError && (
            <p className="mt-3 text-sm text-red-400">{authError}</p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-6 w-full rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            {loggingIn ? "جاري التحقق..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    );
  }

  // ---- Products Handlers ----
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    readPreview(selected, setPreview);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatusIsError(true);
      setStatusMsg("برجاء اختيار صورة للمنتج أولاً.");
      return;
    }

    setSubmitting(true);
    setStatusMsg("");
    setStatusIsError(false);

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("price", price.trim());
    fd.append("category", category);
    fd.append("description", description.trim());
    fd.append("image", file);

    const res = await createProductWithImage(fd);
    setSubmitting(false);

    if (!res.ok) {
      setStatusIsError(true);
      setStatusMsg(res.error || "حدث خطأ أثناء إضافة المنتج");
      return;
    }

    setName("");
    setPrice("");
    setDescription("");
    setFile(null);
    setPreview("");
    if (productFileInputRef.current) productFileInputRef.current.value = "";
    setStatusIsError(false);
    setStatusMsg("تمت إضافة المنتج ورفع الصورة بنجاح ✓");
    router.refresh();
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`هل أنت متأكد من حذف "${product.name}"؟`)) return;
    setBusyProductId(product.id);
    setStatusMsg("");
    const res = await deleteProductById(product.id);
    setBusyProductId(null);

    if (!res.ok) {
      setStatusIsError(true);
      setStatusMsg(res.error || "تعذّر حذف المنتج");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    router.refresh();
  };

  // ---- Offers Handlers ----
  const handleOfferFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setOfferFile(selected);
    readPreview(selected, setOfferPreview);
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOffer(true);
    setOfferMsg("");
    setOfferIsError(false);

    const fd = new FormData();
    fd.append("title", offerTitle.trim());
    fd.append("badge", offerBadge.trim() || "عرض خاص");
    fd.append("oldPrice", offerOldPrice.trim());
    fd.append("newPrice", offerNewPrice.trim());
    fd.append("sortOrder", offerSortOrder || "0");
    fd.append("isActive", offerIsActive ? "true" : "false");
    if (offerFile) {
      fd.append("image", offerFile);
    }

    const res = await createOfferWithImage(fd);
    setSavingOffer(false);

    if (!res.ok) {
      setOfferIsError(true);
      setOfferMsg(res.error || "حدث خطأ أثناء إضافة العرض");
      return;
    }

    setOfferTitle("");
    setOfferBadge("عرض خاص");
    setOfferOldPrice("");
    setOfferNewPrice("");
    setOfferSortOrder("0");
    setOfferIsActive(true);
    setOfferFile(null);
    setOfferPreview("");
    if (offerFileInputRef.current) offerFileInputRef.current.value = "";
    setOfferIsError(false);
    setOfferMsg("تمت إضافة العرض بنجاح ✓");
    router.refresh();
  };

  const handleToggleOffer = async (offer: Offer) => {
    setBusyOfferId(offer.id);
    setOfferMsg("");
    const nextState = !offer.is_active;
    const res = await toggleOfferActive(offer.id, nextState);
    setBusyOfferId(null);

    if (!res.ok) {
      setOfferIsError(true);
      setOfferMsg(res.error || "تعذّر تحديث حالة العرض");
      return;
    }

    setOffers((prev) =>
      prev.map((item) =>
        item.id === offer.id ? { ...item, is_active: nextState } : item
      )
    );
    router.refresh();
  };

  const handleDeleteOffer = async (offer: Offer) => {
    if (!window.confirm(`هل أنت متأكد من حذف عرض "${offer.title}"؟`)) return;
    setBusyOfferId(offer.id);
    setOfferMsg("");
    const res = await deleteOfferById(offer.id);
    setBusyOfferId(null);

    if (!res.ok) {
      setOfferIsError(true);
      setOfferMsg(res.error || "تعذّر حذف العرض");
      return;
    }

    setOffers((prev) => prev.filter((item) => item.id !== offer.id));
    router.refresh();
  };

  // ---- Settings Handlers ----
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setLogoFile(selected);
    readPreview(selected, setLogoPreview);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    setSettingsError("");

    const fd = new FormData();
    fd.append("storeName", storeName);
    fd.append("currency", currency);
    fd.append("accentColor", accentColor);
    fd.append("surfaceColor", surfaceColor);
    fd.append("bannerText", bannerText);
    fd.append("existingLogoUrl", existingLogoUrl);
    if (logoFile) {
      fd.append("logo", logoFile);
    }

    const res = await updateSiteSettings(fd);
    setSavingSettings(false);

    if (!res.ok) {
      setSettingsError(res.error || "فشل حفظ الإعدادات");
      return;
    }

    if (res.logoUrl) {
      setExistingLogoUrl(res.logoUrl);
    }
    setLogoFile(null);
    setLogoPreview("");
    setSettingsMsg("تم حفظ اللوجو وإعدادات المتجر بنجاح ✓");
    router.refresh();
  };

  const handleResetColors = () => {
    setAccentColor(DEFAULT_SITE_SETTINGS.accent_color);
    setSurfaceColor(DEFAULT_SITE_SETTINGS.surface_color);
  };

  const totalProducts = products.length;
  const averagePrice =
    totalProducts > 0
      ? Math.round(
          products.reduce((acc, p) => acc + parsePrice(p.price), 0) /
            totalProducts
        )
      : 0;
  const activeOffersCount = offers.filter((o) => o.is_active).length;

  const tabButtonStyle = (tab: AdminTab) =>
    activeTab === tab
      ? {
          backgroundColor: accentColor,
          borderColor: accentColor,
          color: "#000",
        }
      : {
          backgroundColor: surfaceColor,
          borderColor: "rgba(255,255,255,0.1)",
          color: "#d1d5db",
        };

  return (
    <div className="min-h-screen bg-[#0d0d0d] px-4 py-10 text-white" dir="rtl">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={storeName}
                className="h-12 w-12 rounded-xl border border-white/10 bg-black/40 object-contain p-1"
              />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10"
                style={{
                  backgroundColor: `${accentColor}1f`,
                  color: accentColor,
                }}
              >
                <ImageIcon className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold" style={{ color: accentColor }}>
                لوحة تحكم {storeName}
              </h1>
              <p className="text-xs text-gray-400">
                إدارة المنتجات والعروض وإعدادات الهوية
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-200 transition hover:bg-white/5"
            >
              <ExternalLink className="h-4 w-4" />
              معاينة المتجر
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
            style={tabButtonStyle("products")}
          >
            <LayoutGrid className="h-4 w-4" />
            المنتجات ({totalProducts})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("offers")}
            className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
            style={tabButtonStyle("offers")}
          >
            <Flame className="h-4 w-4" />
            العروض والخصومات ({offers.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
            style={tabButtonStyle("settings")}
          >
            <Palette className="h-4 w-4" />
            اللوجو وإعدادات المتجر
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Package className="h-6 w-6" style={{ color: accentColor }} />
                <div>
                  <p className="text-sm text-gray-400">إجمالي المنتجات</p>
                  <p className="text-2xl font-bold">{totalProducts}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Tags className="h-6 w-6" style={{ color: accentColor }} />
                <div>
                  <p className="text-sm text-gray-400">عدد الفئات</p>
                  <p className="text-2xl font-bold">{CATEGORIES.length}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <TrendingUp
                  className="h-6 w-6"
                  style={{ color: accentColor }}
                />
                <div>
                  <p className="text-sm text-gray-400">متوسط السعر</p>
                  <p className="text-2xl font-bold">
                    {averagePrice.toLocaleString()} {currency}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddProduct}
              className="mb-10 rounded-2xl border p-6"
              style={{
                backgroundColor: surfaceColor,
                borderColor: `${accentColor}4d`,
              }}
            >
              <h2
                className="mb-4 text-lg font-bold"
                style={{ color: accentColor }}
              >
                إضافة منتج جديد
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اسم المنتج"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />
                <input
                  type="text"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="السعر (مثال: 2,500)"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <label
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed bg-[#0d0d0d] py-2.5 text-sm"
                  style={{
                    borderColor: `${accentColor}99`,
                    color: accentColor,
                  }}
                >
                  <Upload className="h-4 w-4" />
                  <span className="truncate px-2">
                    {file ? file.name : "اختر صورة من الجهاز"}
                  </span>
                  <input
                    ref={productFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف ومواصفات المنتج (اختياري — مثال: الوزن 19 oz، مقاس التيب 12.5mm، خشب مابل، شامل جراب)"
                  className="resize-none rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 text-sm outline-none focus:border-white/40 md:col-span-2"
                />
              </div>

              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="mt-4 h-28 w-28 rounded-xl border border-white/10 object-cover"
                />
              )}

              {statusMsg && (
                <p
                  className={`mt-3 text-sm ${statusIsError ? "text-red-400" : ""}`}
                  style={statusIsError ? undefined : { color: accentColor }}
                >
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                {submitting ? "جاري الرفع والحفظ..." : "إضافة المنتج"}
              </button>
            </form>

            <div className="space-y-3">
              {products.length === 0 ? (
                <div className="rounded-2xl border border-white/10 py-10 text-center text-sm text-gray-400">
                  لا توجد منتجات حالياً. أضف أول منتج من النموذج أعلاه.
                </div>
              ) : (
                products.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/10 p-3"
                    style={{ backgroundColor: surfaceColor }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-black/40 text-gray-500">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.category}</p>
                        {p.description && (
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {p.description}
                          </p>
                        )}
                        <p
                          className="text-sm font-bold"
                          style={{ color: accentColor }}
                        >
                          {p.price} {currency}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busyProductId === p.id}
                      onClick={() => handleDeleteProduct(p)}
                      aria-label={`حذف ${p.name}`}
                      className="shrink-0 rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Offers Tab */}
        {activeTab === "offers" && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Flame className="h-6 w-6" style={{ color: accentColor }} />
                <div>
                  <p className="text-sm text-gray-400">إجمالي العروض</p>
                  <p className="text-2xl font-bold">{offers.length}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Eye className="h-6 w-6 text-green-400" />
                <div>
                  <p className="text-sm text-gray-400">عروض ظاهرة بالمتجر</p>
                  <p className="text-2xl font-bold">{activeOffersCount}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <EyeOff className="h-6 w-6 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-400">عروض مخفية</p>
                  <p className="text-2xl font-bold">
                    {offers.length - activeOffersCount}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAddOffer}
              className="mb-10 rounded-2xl border p-6"
              style={{
                backgroundColor: surfaceColor,
                borderColor: `${accentColor}4d`,
              }}
            >
              <h2
                className="mb-4 text-lg font-bold"
                style={{ color: accentColor }}
              >
                إضافة عرض جديد
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  required
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="عنوان العرض (مثال: طقم عصا + جراب جلد)"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />

                <input
                  type="text"
                  required
                  value={offerBadge}
                  onChange={(e) => setOfferBadge(e.target.value)}
                  placeholder="الشارة (مثال: خصم 20% أو عرض خاص)"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />

                <input
                  type="text"
                  required
                  value={offerOldPrice}
                  onChange={(e) => setOfferOldPrice(e.target.value)}
                  placeholder="السعر قبل الخصم (مثال: 3,500)"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />

                <input
                  type="text"
                  required
                  value={offerNewPrice}
                  onChange={(e) => setOfferNewPrice(e.target.value)}
                  placeholder="السعر بعد الخصم (مثال: 2,800)"
                  className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2">
                  <label className="text-xs whitespace-nowrap text-gray-400">
                    ترتيب الظهور:
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={offerSortOrder}
                    onChange={(e) => setOfferSortOrder(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>

                <label
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed bg-[#0d0d0d] py-2.5 text-sm"
                  style={{
                    borderColor: `${accentColor}99`,
                    color: accentColor,
                  }}
                >
                  <Upload className="h-4 w-4" />
                  <span className="truncate px-2">
                    {offerFile ? offerFile.name : "صورة العرض (اختياري)"}
                  </span>
                  <input
                    ref={offerFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleOfferFileChange}
                    className="hidden"
                  />
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-300 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={offerIsActive}
                    onChange={(e) => setOfferIsActive(e.target.checked)}
                    className="h-4 w-4 accent-[#D4AF37]"
                  />
                  إظهار العرض فوراً في شريط العروض بالمتجر
                </label>
              </div>

              {offerPreview && (
                <img
                  src={offerPreview}
                  alt="Offer Preview"
                  className="mt-4 h-28 w-44 rounded-xl border border-white/10 object-cover"
                />
              )}

              {offerMsg && (
                <p
                  className={`mt-3 text-sm ${offerIsError ? "text-red-400" : ""}`}
                  style={offerIsError ? undefined : { color: accentColor }}
                >
                  {offerMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={savingOffer}
                className="mt-6 w-full rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                {savingOffer ? "جاري حفظ العرض..." : "إضافة العرض"}
              </button>
            </form>

            <div className="space-y-3">
              {offers.length === 0 ? (
                <div className="rounded-2xl border border-white/10 py-10 text-center text-sm text-gray-400">
                  لا توجد عروض مسجلة بعد. أضف أول عرض من النموذج أعلاه.
                </div>
              ) : (
                offers.map((offer) => (
                  <div
                    key={offer.id}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-3 transition ${
                      offer.is_active
                        ? "border-white/10"
                        : "border-white/5 opacity-60"
                    }`}
                    style={{ backgroundColor: surfaceColor }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {offer.image_url ? (
                        <img
                          src={offer.image_url}
                          alt={offer.title}
                          className="h-16 w-20 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-black/40"
                          style={{ color: accentColor }}
                        >
                          <Flame className="h-5 w-5" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-black"
                            style={{ backgroundColor: accentColor }}
                          >
                            {offer.badge}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              offer.is_active
                                ? "bg-green-500/15 text-green-300"
                                : "bg-white/10 text-gray-400"
                            }`}
                          >
                            {offer.is_active ? "نشط" : "مخفي"}
                          </span>
                          <span className="text-[11px] text-gray-500">
                            ترتيب: {offer.sort_order}
                          </span>
                        </div>

                        <p className="mt-1 truncate font-semibold">
                          {offer.title}
                        </p>

                        <div className="flex items-baseline gap-2">
                          <span
                            className="text-sm font-bold"
                            style={{ color: accentColor }}
                          >
                            {offer.new_price} {currency}
                          </span>
                          <span className="text-xs text-gray-500 line-through">
                            {offer.old_price} {currency}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={busyOfferId === offer.id}
                        onClick={() => handleToggleOffer(offer)}
                        className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-gray-200 transition hover:bg-white/10 disabled:opacity-40"
                      >
                        {offer.is_active ? (
                          <>
                            <EyeOff className="h-4 w-4" />
                            إخفاء
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4 text-green-400" />
                            تفعيل
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={busyOfferId === offer.id}
                        onClick={() => handleDeleteOffer(offer)}
                        aria-label={`حذف ${offer.title}`}
                        className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: surfaceColor,
              borderColor: `${accentColor}4d`,
            }}
          >
            <h2
              className="mb-6 text-lg font-bold"
              style={{ color: accentColor }}
            >
              إعدادات الهوية واللوجو
            </h2>

            {/* Logo Upload */}
            <div className="mb-6 flex flex-wrap items-center gap-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-4">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2">
                {activeLogoSrc ? (
                  <img
                    src={activeLogoSrc}
                    alt="Store Logo Preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-gray-500" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <p className="font-semibold">شعار المتجر (Logo)</p>
                <p className="text-xs text-gray-400">
                  يفضّل صورة PNG أو WebP بخلفية شفافة لدقة أفضل على الوضع
                  المظلم.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <label
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-4 py-2 text-sm"
                    style={{
                      borderColor: `${accentColor}99`,
                      color: accentColor,
                    }}
                  >
                    <Upload className="h-4 w-4" />
                    {logoFile ? logoFile.name : "رفع لوجو جديد"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </label>
                  {existingLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setExistingLogoUrl("");
                        setLogoFile(null);
                        setLogoPreview("");
                      }}
                      className="rounded-lg border border-red-500/40 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      إزالة اللوجو
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Store Info & Colors */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">اسم المتجر</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">العملة</label>
                <input
                  type="text"
                  required
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="مثال: ج.م أو $"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm text-gray-300">
                  نص شريط الإعلانات العلوي (اختياري)
                </label>
                <input
                  type="text"
                  value={bannerText}
                  onChange={(e) => setBannerText(e.target.value)}
                  placeholder="مثال: شحن مجاني للطلبات فوق 5,000 ج.م"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-white/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">
                  اللون الأساسي (الذهبي / Accent)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded bg-transparent"
                  />
                  <input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">
                  لون خلفية البطاقات (Surface)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2">
                  <input
                    type="color"
                    value={surfaceColor}
                    onChange={(e) => setSurfaceColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded bg-transparent"
                  />
                  <input
                    type="text"
                    value={surfaceColor}
                    onChange={(e) => setSurfaceColor(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {settingsError && (
              <p className="mt-4 text-sm text-red-400">{settingsError}</p>
            )}
            {settingsMsg && (
              <p className="mt-4 text-sm" style={{ color: accentColor }}>
                {settingsMsg}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={savingSettings}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <Save className="h-4 w-4" />
                {savingSettings
                  ? "جاري حفظ الإعدادات..."
                  : "حفظ اللوجو والإعدادات"}
              </button>

              <button
                type="button"
                onClick={handleResetColors}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
              >
                استعادة الألوان الافتراضية
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}